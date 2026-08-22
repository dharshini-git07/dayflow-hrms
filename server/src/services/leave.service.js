const prisma = require('../config/db');
const { parseBusinessDateString } = require('../utils/dateHelper');

const VALID_LEAVE_TYPES = ['PAID', 'SICK', 'UNPAID'];
const VALID_LEAVE_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

/**
 * Helper to format date to YYYY-MM-DD string safely
 */
const formatDateString = (dateObj) => {
  if (!dateObj) return '';
  const d = new Date(dateObj);
  return d.toISOString().split('T')[0];
};

/**
 * Resolve employee by User ID
 */
const getEmployeeByUserId = async (userId) => {
  const employee = await prisma.employee.findUnique({
    where: { userId }
  });

  if (!employee) {
    const error = new Error('Employee profile not found');
    error.statusCode = 404;
    throw error;
  }

  return employee;
};

/**
 * Apply for a new leave request (Employee)
 * @param {string} userId
 * @param {object} leaveData - { leaveType, startDate, endDate, reason }
 * @param {string} ipAddress
 */
const applyLeave = async (userId, leaveData, ipAddress = null) => {
  const employee = await getEmployeeByUserId(userId);
  const { leaveType, startDate, endDate, reason } = leaveData || {};

  // 1. Validation: Required fields
  if (!leaveType || !startDate || !endDate || !reason) {
    const error = new Error('All fields are required: leaveType, startDate, endDate, reason');
    error.statusCode = 400;
    throw error;
  }

  // 2. Validation: Enum leaveType
  const normalizedType = leaveType.trim().toUpperCase();
  if (!VALID_LEAVE_TYPES.includes(normalizedType)) {
    const error = new Error(`Invalid leave type. Allowed values: ${VALID_LEAVE_TYPES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  // 3. Validation: Reason non-empty
  if (!reason.trim()) {
    const error = new Error('Leave reason cannot be empty');
    error.statusCode = 400;
    throw error;
  }

  // 4. Validation: Date parsing & comparison
  const start = parseBusinessDateString(startDate) || new Date(startDate);
  const end = parseBusinessDateString(endDate) || new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    const error = new Error('Invalid start or end date format');
    error.statusCode = 400;
    throw error;
  }

  if (start.getTime() > end.getTime()) {
    const error = new Error('Start date must not be after end date');
    error.statusCode = 400;
    throw error;
  }

  // 5. Create Leave Request & Activity Log
  const leaveRequest = await prisma.$transaction(async (tx) => {
    const newLeave = await tx.leaveRequest.create({
      data: {
        employeeId: employee.id,
        leaveType: normalizedType,
        startDate: start,
        endDate: end,
        reason: reason.trim(),
        status: 'PENDING'
      }
    });

    await tx.activityLog.create({
      data: {
        userId,
        action: 'LEAVE_APPLIED',
        details: `Applied for ${normalizedType} leave from ${formatDateString(start)} to ${formatDateString(end)}`,
        ipAddress
      }
    });

    return newLeave;
  });

  return leaveRequest;
};

/**
 * Get leave requests applied by the authenticated employee
 * @param {string} userId
 * @param {object} options - { status, leaveType, page, limit }
 */
const getMyLeaves = async (userId, { status, leaveType, page = 1, limit = 10 }) => {
  const employee = await getEmployeeByUserId(userId);

  const pageInt = Math.max(1, parseInt(page) || 1);
  const limitInt = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const skip = (pageInt - 1) * limitInt;

  const where = { employeeId: employee.id };

  if (status && VALID_LEAVE_STATUSES.includes(status.trim().toUpperCase())) {
    where.status = status.trim().toUpperCase();
  }

  if (leaveType && VALID_LEAVE_TYPES.includes(leaveType.trim().toUpperCase())) {
    where.leaveType = leaveType.trim().toUpperCase();
  }

  const [records, total] = await Promise.all([
    prisma.leaveRequest.findMany({
      where,
      include: {
        approver: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitInt
    }),
    prisma.leaveRequest.count({ where })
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
 * Get single leave request details by ID with access control
 * @param {object} user - { id, role }
 * @param {string} leaveId
 */
const getLeaveById = async (user, leaveId) => {
  const leave = await prisma.leaveRequest.findUnique({
    where: { id: leaveId },
    include: {
      employee: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      },
      approver: {
        select: {
          id: true,
          email: true,
          role: true
        }
      }
    }
  });

  if (!leave) {
    const error = new Error('Leave request not found');
    error.statusCode = 404;
    throw error;
  }

  // Access Control: Employee can only view their own leave requests
  if (user.role === 'EMPLOYEE' && leave.employee.userId !== user.id) {
    const error = new Error("Forbidden: Cannot access another employee's leave request");
    error.statusCode = 403;
    throw error;
  }

  return leave;
};

/**
 * Get all leave requests for HR overview with optional filters & pagination
 * @param {object} filters - { status, leaveType, employeeId, startDate, endDate, page, limit }
 */
const getHRLeaveRequests = async ({ status, leaveType, employeeId, startDate, endDate, page = 1, limit = 20 }) => {
  const pageInt = Math.max(1, parseInt(page) || 1);
  const limitInt = Math.max(1, Math.min(100, parseInt(limit) || 20));
  const skip = (pageInt - 1) * limitInt;

  const where = {};

  if (status && VALID_LEAVE_STATUSES.includes(status.trim().toUpperCase())) {
    where.status = status.trim().toUpperCase();
  }

  if (leaveType && VALID_LEAVE_TYPES.includes(leaveType.trim().toUpperCase())) {
    where.leaveType = leaveType.trim().toUpperCase();
  }

  if (employeeId && typeof employeeId === 'string') {
    where.employeeId = employeeId.trim();
  }

  if (startDate) {
    const parsedStart = parseBusinessDateString(startDate) || new Date(startDate);
    if (!isNaN(parsedStart.getTime())) {
      where.startDate = { gte: parsedStart };
    }
  }

  if (endDate) {
    const parsedEnd = parseBusinessDateString(endDate) || new Date(endDate);
    if (!isNaN(parsedEnd.getTime())) {
      where.endDate = { lte: parsedEnd };
    }
  }

  const [records, total] = await Promise.all([
    prisma.leaveRequest.findMany({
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
        },
        approver: {
          select: {
            id: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitInt
    }),
    prisma.leaveRequest.count({ where })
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
 * Approve a pending leave request (HR-only)
 * @param {string} hrUserId
 * @param {string} leaveId
 * @param {string} ipAddress
 */
const approveLeave = async (hrUserId, leaveId, ipAddress = null) => {
  const leave = await prisma.leaveRequest.findUnique({
    where: { id: leaveId },
    include: {
      employee: {
        select: {
          id: true,
          userId: true,
          employeeCode: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  if (!leave) {
    const error = new Error('Leave request not found');
    error.statusCode = 404;
    throw error;
  }

  if (leave.status !== 'PENDING') {
    const error = new Error('Leave request has already been processed');
    error.statusCode = 409;
    throw error;
  }

  const updatedLeave = await prisma.$transaction(async (tx) => {
    // 1. Update Leave Status
    const updated = await tx.leaveRequest.update({
      where: { id: leaveId },
      data: {
        status: 'APPROVED',
        approvedBy: hrUserId
      }
    });

    // 2. Create Employee Notification
    const startStr = formatDateString(leave.startDate);
    const endStr = formatDateString(leave.endDate);
    await tx.notification.create({
      data: {
        userId: leave.employee.userId,
        title: 'Leave Request Approved',
        message: `Your ${leave.leaveType} leave request from ${startStr} to ${endStr} has been approved.`
      }
    });

    // 3. Activity Log
    await tx.activityLog.create({
      data: {
        userId: hrUserId,
        action: 'LEAVE_APPROVED',
        details: `Approved leave request (${leaveId}) for employee ${leave.employee.employeeCode}`,
        ipAddress
      }
    });

    return updated;
  });

  return updatedLeave;
};

/**
 * Reject a pending leave request (HR-only)
 * @param {string} hrUserId
 * @param {string} leaveId
 * @param {string} rejectionReason
 * @param {string} ipAddress
 */
const rejectLeave = async (hrUserId, leaveId, rejectionReason, ipAddress = null) => {
  if (!rejectionReason || typeof rejectionReason !== 'string' || !rejectionReason.trim()) {
    const error = new Error('Rejection reason is required');
    error.statusCode = 400;
    throw error;
  }

  const leave = await prisma.leaveRequest.findUnique({
    where: { id: leaveId },
    include: {
      employee: {
        select: {
          id: true,
          userId: true,
          employeeCode: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  if (!leave) {
    const error = new Error('Leave request not found');
    error.statusCode = 404;
    throw error;
  }

  if (leave.status !== 'PENDING') {
    const error = new Error('Leave request has already been processed');
    error.statusCode = 409;
    throw error;
  }

  const cleanReason = rejectionReason.trim();

  const updatedLeave = await prisma.$transaction(async (tx) => {
    // 1. Update Leave Status
    const updated = await tx.leaveRequest.update({
      where: { id: leaveId },
      data: {
        status: 'REJECTED',
        approvedBy: hrUserId,
        rejectionReason: cleanReason
      }
    });

    // 2. Create Employee Notification
    const startStr = formatDateString(leave.startDate);
    const endStr = formatDateString(leave.endDate);
    await tx.notification.create({
      data: {
        userId: leave.employee.userId,
        title: 'Leave Request Rejected',
        message: `Your ${leave.leaveType} leave request from ${startStr} to ${endStr} has been rejected. Reason: ${cleanReason}`
      }
    });

    // 3. Activity Log
    await tx.activityLog.create({
      data: {
        userId: hrUserId,
        action: 'LEAVE_REJECTED',
        details: `Rejected leave request (${leaveId}) for employee ${leave.employee.employeeCode}. Reason: ${cleanReason}`,
        ipAddress
      }
    });

    return updated;
  });

  return updatedLeave;
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getLeaveById,
  getHRLeaveRequests,
  approveLeave,
  rejectLeave
};
