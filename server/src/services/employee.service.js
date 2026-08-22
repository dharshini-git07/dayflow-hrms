const prisma = require('../config/db');

/**
 * Get profile of the currently authenticated employee
 * @param {string} userId
 */
const getSelfProfile = async (userId) => {
  const employee = await prisma.employee.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true
        }
      }
    }
  });

  if (!employee) {
    const error = new Error('Employee profile not found');
    error.statusCode = 404;
    throw error;
  }

  return employee;
};

/**
 * Get list of all employees (HR-only)
 */
const getAllEmployees = async () => {
  const employees = await prisma.employee.findMany({
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true
        }
      }
    },
    orderBy: { employeeCode: 'asc' }
  });

  return employees;
};

/**
 * Get detailed employee profile by Employee ID (HR-only)
 * @param {string} employeeId
 */
const getEmployeeById = async (employeeId) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true
        }
      },
      attendances: {
        take: 5,
        orderBy: { date: 'desc' },
        select: {
          id: true,
          date: true,
          checkIn: true,
          checkOut: true,
          status: true,
          workHours: true
        }
      }
    }
  });

  if (!employee) {
    const error = new Error('Employee not found');
    error.statusCode = 404;
    throw error;
  }

  // Attendance summary metrics
  const totalAttendanceCount = await prisma.attendance.count({
    where: { employeeId }
  });

  const presentCount = await prisma.attendance.count({
    where: { employeeId, status: 'PRESENT' }
  });

  return {
    ...employee,
    attendanceSummary: {
      totalRecords: totalAttendanceCount,
      presentCount,
      recentAttendances: employee.attendances
    }
  };
};

module.exports = {
  getSelfProfile,
  getAllEmployees,
  getEmployeeById
};
