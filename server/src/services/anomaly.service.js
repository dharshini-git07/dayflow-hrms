const prisma = require('../config/db');
const { isLateCheckIn, isEarlyCheckout } = require('../utils/dateHelper');

const VALID_ALERT_TYPES = ['FREQUENT_LATE', 'EXCESSIVE_OVERTIME', 'EARLY_CHECKOUT', 'UNUSUAL_ABSENCE'];
const VALID_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH'];

/**
 * Detect attendance anomalies for a single employee based on 30-day window
 * @param {string} employeeId
 */
const detectEmployeeAnomalies = async (employeeId) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId }
  });

  if (!employee) {
    const error = new Error('Employee not found');
    error.statusCode = 404;
    throw error;
  }

  const employeeName = `${employee.firstName} ${employee.lastName}`.trim();

  // 30-day window start
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Fetch actual attendance records from PostgreSQL
  const attendances = await prisma.attendance.findMany({
    where: {
      employeeId,
      date: { gte: thirtyDaysAgo }
    }
  });

  // Calculate metrics
  let lateCount = 0;
  let overtimeCount = 0;
  let earlyCheckoutCount = 0;
  let absenceCount = 0;

  for (const record of attendances) {
    if (record.status === 'ABSENT') {
      absenceCount++;
    } else {
      if (record.checkIn && isLateCheckIn(record.checkIn)) {
        lateCount++;
      }
      if (record.checkOut && isEarlyCheckout(record.checkOut)) {
        earlyCheckoutCount++;
      }
      if (record.workHours && record.workHours > 9.0) {
        overtimeCount++;
      }
    }
  }

  const rulesToEvaluate = [
    {
      type: 'FREQUENT_LATE',
      count: lateCount,
      minThreshold: 3,
      getMessage: (c) => `${employeeName} has arrived late ${c} times in the last 30 days.`
    },
    {
      type: 'EXCESSIVE_OVERTIME',
      count: overtimeCount,
      minThreshold: 3,
      getMessage: (c) => `${employeeName} worked more than 9 hours on ${c} days in the last 30 days.`
    },
    {
      type: 'EARLY_CHECKOUT',
      count: earlyCheckoutCount,
      minThreshold: 3,
      getMessage: (c) => `${employeeName} checked out early ${c} times in the last 30 days.`
    },
    {
      type: 'UNUSUAL_ABSENCE',
      count: absenceCount,
      minThreshold: 3,
      getMessage: (c) => `${employeeName} has ${c} absent days in the last 30 days.`
    }
  ];

  const processedAlerts = [];

  for (const rule of rulesToEvaluate) {
    if (rule.count >= rule.minThreshold) {
      const severity = rule.count >= 5 ? 'HIGH' : 'MEDIUM';
      const message = rule.getMessage(rule.count);

      // Check existing unresolved alert for deduplication
      const existingAlert = await prisma.attendanceAlert.findFirst({
        where: {
          employeeId,
          alertType: rule.type,
          isResolved: false
        }
      });

      if (existingAlert) {
        // Update existing alert with updated count/message & severity
        const updated = await prisma.attendanceAlert.update({
          where: { id: existingAlert.id },
          data: {
            severity,
            message
          }
        });
        processedAlerts.push(updated);
      } else {
        // Create new alert row
        const created = await prisma.attendanceAlert.create({
          data: {
            employeeId,
            alertType: rule.type,
            severity,
            message,
            isResolved: false
          }
        });
        processedAlerts.push(created);
      }
    }
  }

  return processedAlerts;
};

/**
 * Detect attendance anomalies for all employees across the company
 */
const detectAllEmployeeAnomalies = async () => {
  const employees = await prisma.employee.findMany({
    select: { id: true }
  });

  let totalAlertsProcessed = 0;

  for (const emp of employees) {
    const alerts = await detectEmployeeAnomalies(emp.id);
    totalAlertsProcessed += alerts.length;
  }

  return {
    employeesAnalyzed: employees.length,
    alertsProcessed: totalAlertsProcessed,
    status: 'Detection completed successfully'
  };
};

/**
 * Get paginated & filterable list of anomaly alerts (HR-only)
 * @param {object} filters - { employeeId, alertType, severity, isResolved, page, limit }
 */
const getAnomalies = async ({ employeeId, alertType, severity, isResolved, page = 1, limit = 20 }) => {
  const pageInt = Math.max(1, parseInt(page) || 1);
  const limitInt = Math.max(1, Math.min(100, parseInt(limit) || 20));
  const skip = (pageInt - 1) * limitInt;

  const where = {};

  if (employeeId && typeof employeeId === 'string') {
    where.employeeId = employeeId.trim();
  }

  if (alertType && VALID_ALERT_TYPES.includes(alertType.trim().toUpperCase())) {
    where.alertType = alertType.trim().toUpperCase();
  }

  if (severity && VALID_SEVERITIES.includes(severity.trim().toUpperCase())) {
    where.severity = severity.trim().toUpperCase();
  }

  if (isResolved !== undefined && isResolved !== null) {
    if (typeof isResolved === 'boolean') {
      where.isResolved = isResolved;
    } else if (typeof isResolved === 'string') {
      const lower = isResolved.trim().toLowerCase();
      if (lower === 'true') where.isResolved = true;
      if (lower === 'false') where.isResolved = false;
    }
  }

  const [records, total] = await Promise.all([
    prisma.attendanceAlert.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: true,
            designation: true
          }
        }
      },
      orderBy: [
        { isResolved: 'asc' }, // Unresolved first
        { createdAt: 'desc' }  // Newest first
      ],
      skip,
      take: limitInt
    }),
    prisma.attendanceAlert.count({ where })
  ]);

  return {
    records,
    pagination: {
      total,
      page: pageInt,
      limit: limitInt,
      totalPages: Math.ceil(total / limitInt) || 1
    }
  };
};

/**
 * Resolve an anomaly alert (HR-only)
 * @param {string} hrUserId
 * @param {string} alertId
 * @param {string} ipAddress
 */
const resolveAnomaly = async (hrUserId, alertId, ipAddress = null) => {
  const alert = await prisma.attendanceAlert.findUnique({
    where: { id: alertId }
  });

  if (!alert) {
    const error = new Error('Anomaly alert not found');
    error.statusCode = 404;
    throw error;
  }

  if (alert.isResolved) {
    const error = new Error('Alert is already resolved');
    error.statusCode = 409;
    throw error;
  }

  const updatedAlert = await prisma.$transaction(async (tx) => {
    const updated = await tx.attendanceAlert.update({
      where: { id: alertId },
      data: { isResolved: true }
    });

    await tx.activityLog.create({
      data: {
        userId: hrUserId,
        action: 'ANOMALY_RESOLVED',
        details: `Resolved ${alert.alertType} alert (${alertId}) for employee ${alert.employeeId}`,
        ipAddress
      }
    });

    return updated;
  });

  return updatedAlert;
};

/**
 * Get HR anomaly summary metrics & concerning employees
 */
const getAnomalySummary = async () => {
  const [
    totalAlerts,
    unresolvedAlerts,
    highSeverity,
    mediumSeverity,
    frequentLate,
    excessiveOvertime,
    earlyCheckout,
    unusualAbsence,
    unresolvedAlertRecords
  ] = await Promise.all([
    prisma.attendanceAlert.count(),
    prisma.attendanceAlert.count({ where: { isResolved: false } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, severity: 'HIGH' } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, severity: 'MEDIUM' } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, alertType: 'FREQUENT_LATE' } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, alertType: 'EXCESSIVE_OVERTIME' } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, alertType: 'EARLY_CHECKOUT' } }),
    prisma.attendanceAlert.count({ where: { isResolved: false, alertType: 'UNUSUAL_ABSENCE' } }),
    prisma.attendanceAlert.findMany({
      where: { isResolved: false },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: true
          }
        }
      }
    })
  ]);

  // Group concerning employees
  const employeeMap = new Map();

  for (const alert of unresolvedAlertRecords) {
    const empId = alert.employee.id;
    if (!employeeMap.has(empId)) {
      employeeMap.set(empId, {
        employeeId: empId,
        employeeCode: alert.employee.employeeCode,
        employeeName: `${alert.employee.firstName} ${alert.employee.lastName}`.trim(),
        department: alert.employee.department,
        riskIndicators: 0,
        alerts: []
      });
    }

    const empData = employeeMap.get(empId);
    empData.riskIndicators += 1;
    if (!empData.alerts.includes(alert.alertType)) {
      empData.alerts.push(alert.alertType);
    }
  }

  const concerningEmployees = Array.from(employeeMap.values()).sort(
    (a, b) => b.riskIndicators - a.riskIndicators
  );

  return {
    totalAlerts,
    unresolvedAlerts,
    highSeverity,
    mediumSeverity,
    frequentLate,
    excessiveOvertime,
    earlyCheckout,
    unusualAbsence,
    concerningEmployees
  };
};

module.exports = {
  detectEmployeeAnomalies,
  detectAllEmployeeAnomalies,
  getAnomalies,
  resolveAnomaly,
  getAnomalySummary
};
