const prisma = require('../config/db');
const { getKolkataBusinessDate, parseBusinessDateString } = require('../utils/dateHelper');

/**
 * Resolve employee record by User ID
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
 * Attendance Check-In (Uses Asia/Kolkata business date)
 * @param {string} userId
 */
const checkIn = async (userId) => {
  const employee = await getEmployeeByUserId(userId);
  const todayDate = getKolkataBusinessDate();
  const now = new Date();

  // Check if attendance record already exists for today
  const existingRecord = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId: employee.id,
        date: todayDate
      }
    }
  });

  if (existingRecord) {
    const error = new Error('Already checked in today');
    error.statusCode = 400;
    throw error;
  }

  try {
    const attendance = await prisma.attendance.create({
      data: {
        employeeId: employee.id,
        date: todayDate,
        checkIn: now,
        status: 'PRESENT',
        workHours: 0.0
      }
    });

    return attendance;
  } catch (err) {
    // Handle Prisma unique constraint race condition
    if (err.code === 'P2002') {
      const error = new Error('Already checked in today');
      error.statusCode = 400;
      throw error;
    }
    throw err;
  }
};

/**
 * Attendance Check-Out
 * @param {string} userId
 */
const checkOut = async (userId) => {
  const employee = await getEmployeeByUserId(userId);
  const todayDate = getKolkataBusinessDate();
  const now = new Date();

  // Find today's attendance record
  const existingRecord = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId: employee.id,
        date: todayDate
      }
    }
  });

  if (!existingRecord || !existingRecord.checkIn) {
    const error = new Error('No check-in record found for today');
    error.statusCode = 400;
    throw error;
  }

  if (existingRecord.checkOut) {
    const error = new Error('Already checked out today');
    error.statusCode = 400;
    throw error;
  }

  const checkInTime = new Date(existingRecord.checkIn);
  if (now.getTime() < checkInTime.getTime()) {
    const error = new Error('Invalid check-out timestamp: check-out cannot occur before check-in');
    error.statusCode = 400;
    throw error;
  }

  // Calculate work hours rounded to 2 decimal places
  const diffMs = now.getTime() - checkInTime.getTime();
  const workHours = Math.max(0, parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2)));

  const updatedAttendance = await prisma.attendance.update({
    where: { id: existingRecord.id },
    data: {
      checkOut: now,
      workHours
    }
  });

  return updatedAttendance;
};

/**
 * Get today's attendance record for the authenticated employee
 * @param {string} userId
 */
const getTodayAttendance = async (userId) => {
  const employee = await getEmployeeByUserId(userId);
  const todayDate = getKolkataBusinessDate();

  const record = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId: employee.id,
        date: todayDate
      }
    }
  });

  return {
    checkedIn: !!record,
    checkedOut: !!record?.checkOut,
    attendance: record || null
  };
};

/**
 * Get attendance history for the authenticated employee
 * @param {string} userId
 * @param {object} queryOptions - { page, limit }
 */
const getMyAttendanceHistory = async (userId, { page = 1, limit = 10 }) => {
  const employee = await getEmployeeByUserId(userId);

  const pageInt = Math.max(1, parseInt(page) || 1);
  const limitInt = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const skip = (pageInt - 1) * limitInt;

  const [records, total] = await Promise.all([
    prisma.attendance.findMany({
      where: { employeeId: employee.id },
      orderBy: { date: 'desc' },
      skip,
      take: limitInt
    }),
    prisma.attendance.count({
      where: { employeeId: employee.id }
    })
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
 * HR Attendance View (Filtered & Paginated)
 * @param {object} query - { employeeId, date, status, page, limit }
 */
const getHRAttendanceRecords = async ({ employeeId, date, status, page = 1, limit = 20 }) => {
  const pageInt = Math.max(1, parseInt(page) || 1);
  const limitInt = Math.max(1, Math.min(100, parseInt(limit) || 20));
  const skip = (pageInt - 1) * limitInt;

  const where = {};

  if (employeeId && typeof employeeId === 'string') {
    where.employeeId = employeeId.trim();
  }

  if (date) {
    const parsedDate = parseBusinessDateString(date);
    if (parsedDate) {
      where.date = parsedDate;
    }
  }

  const validStatuses = ['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'];
  if (status && validStatuses.includes(status.toUpperCase())) {
    where.status = status.toUpperCase();
  }

  const [records, total] = await Promise.all([
    prisma.attendance.findMany({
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
      orderBy: { date: 'desc' },
      skip,
      take: limitInt
    }),
    prisma.attendance.count({ where })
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

module.exports = {
  checkIn,
  checkOut,
  getTodayAttendance,
  getMyAttendanceHistory,
  getHRAttendanceRecords
};
