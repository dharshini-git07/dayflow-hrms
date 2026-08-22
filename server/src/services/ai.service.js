const prisma = require('../config/db');
const { getAnomalySummary } = require('./anomaly.service');

/**
 * Intent Classifier Helper
 * @param {string} message
 * @returns {string} Intent key
 */
const classifyIntent = (message = '') => {
  const text = message.toLowerCase().trim();

  // Employee Intents
  if (text.includes('leave balance') || text.includes('how many leave') || text.includes('leaves do i have') || text.includes('my leave status') || text.includes('leave count')) {
    return 'LEAVE_BALANCE';
  }
  if (text.includes('leave history') || text.includes('my leave list') || text.includes('past leave') || text.includes('my leaves')) {
    return 'LEAVE_HISTORY';
  }
  if (text.includes('attendance summary') || text.includes('how many days did i attend') || text.includes('my attendance') || text.includes('days attended') || text.includes('days i attended')) {
    return 'ATTENDANCE_SUMMARY';
  }
  if (text.includes('why am i being flagged') || text.includes('why am i flagged') || text.includes('why flagged') || text.includes('reason for alert') || text.includes('why alert')) {
    return 'WHY_FLAGGED';
  }
  if (text.includes('do i have any attendance alert') || text.includes('do i have alerts') || text.includes('attendance alert') || text.includes('my alert') || text.includes('alerts for me')) {
    return 'ATTENDANCE_ALERTS';
  }

  // HR Intents
  if (text.includes('who needs attention') || text.includes('needs attention') || text.includes('risk employee') || text.includes('concerning employee') || text.includes('attention today')) {
    return 'EMPLOYEE_ATTENTION';
  }
  if (text.includes('frequent late') || text.includes('who is late') || text.includes('late arrival') || text.includes('late employee')) {
    return 'FREQUENT_LATE';
  }
  if (text.includes('pending leave') || text.includes('pending leaves') || text.includes('leave requests to approve') || text.includes('leaves pending')) {
    return 'PENDING_LEAVES';
  }
  if (text.includes('attendance concern') || text.includes('overtime concern') || text.includes('early checkout concern') || text.includes('who worked overtime')) {
    return 'ATTENDANCE_CONCERNS';
  }
  if (text.includes('anomaly summary') || text.includes('which employees have anomaly alerts') || text.includes('which employees have alerts') || text.includes('anomaly status')) {
    return 'ANOMALY_SUMMARY';
  }

  return 'UNKNOWN';
};

const HR_INTENTS = ['EMPLOYEE_ATTENTION', 'FREQUENT_LATE', 'PENDING_LEAVES', 'ATTENDANCE_CONCERNS', 'ANOMALY_SUMMARY'];

/**
 * Main AI Chat Processor Service
 * @param {object} user - Authenticated user object from JWT { id, role }
 * @param {string} message - User query text
 */
const chat = async (user, message) => {
  if (!message || typeof message !== 'string' || !message.trim()) {
    const error = new Error('Message text is required');
    error.statusCode = 400;
    throw error;
  }

  const intent = classifyIntent(message);

  // Security / RBAC Check: Employee attempting HR intent
  if (HR_INTENTS.includes(intent) && user.role !== 'HR') {
    return {
      intent: 'UNAUTHORIZED_HR_INTENT',
      answer: "You don't have permission to access organization-wide HR data. As an employee, you can ask about your own attendance, leaves, and alerts.",
      source: 'access_control'
    };
  }

  // Get employee record if applicable
  const employee = await prisma.employee.findUnique({
    where: { userId: user.id }
  });

  // Handle Intent Data Gathering & Response Formatting
  switch (intent) {
    case 'LEAVE_BALANCE': {
      if (!employee) {
        return { intent, answer: 'Employee profile not found.', source: 'database' };
      }
      const [approved, pending, rejected] = await Promise.all([
        prisma.leaveRequest.count({ where: { employeeId: employee.id, status: 'APPROVED' } }),
        prisma.leaveRequest.count({ where: { employeeId: employee.id, status: 'PENDING' } }),
        prisma.leaveRequest.count({ where: { employeeId: employee.id, status: 'REJECTED' } })
      ]);

      return {
        intent,
        answer: `You currently have ${approved} approved leave request(s), ${pending} pending request(s), and ${rejected} rejected request(s). (Note: System tracks leave request statuses; official remaining leave entitlement balances are managed separately by HR.)`,
        source: 'database'
      };
    }

    case 'LEAVE_HISTORY': {
      if (!employee) {
        return { intent, answer: 'Employee profile not found.', source: 'database' };
      }
      const history = await prisma.leaveRequest.findMany({
        where: { employeeId: employee.id },
        orderBy: { createdAt: 'desc' },
        take: 5
      });

      if (history.length === 0) {
        return { intent, answer: 'No leave request history found for your account.', source: 'database' };
      }

      const formatted = history.map((l, i) => {
        const start = new Date(l.startDate).toISOString().split('T')[0];
        const end = new Date(l.endDate).toISOString().split('T')[0];
        return `${i + 1}. ${l.leaveType} leave (${start} to ${end}) - ${l.status}`;
      }).join('; ');

      return {
        intent,
        answer: `Here is your recent leave request history: ${formatted}.`,
        source: 'database'
      };
    }

    case 'ATTENDANCE_SUMMARY': {
      if (!employee) {
        return { intent, answer: 'Employee profile not found.', source: 'database' };
      }

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const records = await prisma.attendance.findMany({
        where: { employeeId: employee.id, date: { gte: thirtyDaysAgo } }
      });

      const presentCount = records.filter(r => r.status === 'PRESENT').length;
      const absentCount = records.filter(r => r.status === 'ABSENT').length;
      const totalHours = records.reduce((sum, r) => sum + (r.workHours || 0), 0).toFixed(1);

      return {
        intent,
        answer: `In the last 30 days, you have recorded ${presentCount} present day(s), ${absentCount} absent day(s), and completed a total of ${totalHours} work hours.`,
        source: 'database'
      };
    }

    case 'ATTENDANCE_ALERTS':
    case 'WHY_FLAGGED': {
      if (!employee) {
        return { intent, answer: 'Employee profile not found.', source: 'database' };
      }

      const alerts = await prisma.attendanceAlert.findMany({
        where: { employeeId: employee.id, isResolved: false },
        orderBy: { createdAt: 'desc' }
      });

      if (alerts.length === 0) {
        return {
          intent,
          answer: 'No current attendance alerts were found. Your attendance record is in good standing.',
          source: 'database'
        };
      }

      const alertDetails = alerts.map(a => `${a.alertType.replace('_', ' ')} (${a.severity}): "${a.message}"`).join('; ');
      return {
        intent,
        answer: `You currently have ${alerts.length} active attendance alert(s): ${alertDetails}`,
        source: 'database'
      };
    }

    // HR INTENTS
    case 'EMPLOYEE_ATTENTION': {
      const summary = await getAnomalySummary();
      if (!summary.concerningEmployees || summary.concerningEmployees.length === 0) {
        return {
          intent,
          answer: 'No employees currently require operational HR attention. All active attendance records are operating normally.',
          source: 'database'
        };
      }

      const list = summary.concerningEmployees.map((e, i) => `${i + 1}. ${e.employeeName} (${e.riskIndicators} risk indicator(s): ${e.alerts.join(', ')})`).join('; ');
      return {
        intent,
        answer: `There are currently ${summary.unresolvedAlerts} unresolved anomaly alert(s) requiring HR attention across ${summary.concerningEmployees.length} employee(s): ${list}.`,
        source: 'database'
      };
    }

    case 'FREQUENT_LATE': {
      const lateAlerts = await prisma.attendanceAlert.findMany({
        where: { alertType: 'FREQUENT_LATE', isResolved: false },
        include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } }
      });

      if (lateAlerts.length === 0) {
        return {
          intent,
          answer: 'No employees are currently flagged with frequent late arrival alerts.',
          source: 'database'
        };
      }

      const details = lateAlerts.map(a => `${a.employee.firstName} ${a.employee.lastName} (${a.employee.employeeCode}): "${a.message}"`).join('; ');
      return {
        intent,
        answer: `The following employee(s) have frequent late arrival alerts: ${details}.`,
        source: 'database'
      };
    }

    case 'PENDING_LEAVES': {
      const pendingRequests = await prisma.leaveRequest.findMany({
        where: { status: 'PENDING' },
        include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } },
        orderBy: { createdAt: 'desc' }
      });

      if (pendingRequests.length === 0) {
        return {
          intent,
          answer: 'There are currently no pending leave requests awaiting approval.',
          source: 'database'
        };
      }

      const list = pendingRequests.map(r => `${r.employee.firstName} ${r.employee.lastName} (${r.leaveType} leave, ${new Date(r.startDate).toISOString().split('T')[0]} to ${new Date(r.endDate).toISOString().split('T')[0]})`).join('; ');
      return {
        intent,
        answer: `There are currently ${pendingRequests.length} pending leave request(s) awaiting approval: ${list}.`,
        source: 'database'
      };
    }

    case 'ATTENDANCE_CONCERNS': {
      const concernAlerts = await prisma.attendanceAlert.findMany({
        where: { alertType: { in: ['EXCESSIVE_OVERTIME', 'EARLY_CHECKOUT'] }, isResolved: false },
        include: { employee: { select: { firstName: true, lastName: true } } }
      });

      if (concernAlerts.length === 0) {
        return {
          intent,
          answer: 'No active excessive overtime or early checkout concerns were found.',
          source: 'database'
        };
      }

      const list = concernAlerts.map(a => `${a.employee.firstName} ${a.employee.lastName} [${a.alertType}]: "${a.message}"`).join('; ');
      return {
        intent,
        answer: `Attendance concerns detected: ${list}.`,
        source: 'database'
      };
    }

    case 'ANOMALY_SUMMARY': {
      const summary = await getAnomalySummary();
      return {
        intent,
        answer: `Anomaly Summary: Total Alerts = ${summary.totalAlerts}, Unresolved = ${summary.unresolvedAlerts} (High Severity: ${summary.highSeverity}, Medium Severity: ${summary.mediumSeverity}). Frequent Late: ${summary.frequentLate}, Overtime: ${summary.excessiveOvertime}, Early Checkout: ${summary.earlyCheckout}, Absence: ${summary.unusualAbsence}.`,
        source: 'database'
      };
    }

    case 'UNKNOWN':
    default: {
      const promptSuggestions = user.role === 'HR'
        ? '"Who needs attention today?", "Who has frequent late arrivals?", "How many pending leaves are there?", "Which employees have anomaly alerts?"'
        : '"How many leaves do I have?", "Show my attendance summary", "Why am I being flagged?", "Do I have any attendance alerts?"';

      return {
        intent: 'UNKNOWN',
        answer: `I am your Dayflow AI HR Assistant. I answer questions based strictly on your organization's PostgreSQL data. As a ${user.role}, you can ask questions such as: ${promptSuggestions}.`,
        source: 'assistant'
      };
    }
  }
};

module.exports = {
  chat,
  classifyIntent
};
