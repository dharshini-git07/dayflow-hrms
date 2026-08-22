const prisma = require('../config/db');
const { hashPassword } = require('../utils/password');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
      },
      payrolls: {
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1
      },
      leaveRequests: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      documents: {
        orderBy: { createdAt: 'desc' }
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
 * Update authenticated employee's own profile (Employee edit: ONLY phone & address allowed)
 * @param {string} userId
 * @param {object} data - { phone, address }
 */
const updateSelfProfile = async (userId, data) => {
  const employee = await prisma.employee.findUnique({ where: { userId } });
  if (!employee) {
    const error = new Error('Employee profile not found');
    error.statusCode = 404;
    throw error;
  }

  const { phone, address } = data || {};

  const updated = await prisma.employee.update({
    where: { id: employee.id },
    data: {
      ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
      ...(address !== undefined ? { address: address ? address.trim() : null } : {})
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true
        }
      },
      payrolls: {
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1
      }
    }
  });

  return updated;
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
      },
      payrolls: {
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1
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
        orderBy: { date: 'desc' }
      },
      leaveRequests: {
        take: 5,
        orderBy: { createdAt: 'desc' }
      },
      payrolls: {
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1
      },
      documents: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!employee) {
    const error = new Error('Employee not found');
    error.statusCode = 404;
    throw error;
  }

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

/**
 * Update employee profile details by HR (HR-only)
 * @param {string} employeeId
 * @param {object} data - { phone, address, department, designation }
 */
const updateEmployeeByHR = async (employeeId, data) => {
  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) {
    const error = new Error('Employee not found');
    error.statusCode = 404;
    throw error;
  }

  const { phone, address, department, designation } = data || {};

  const updated = await prisma.employee.update({
    where: { id: employeeId },
    data: {
      ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
      ...(address !== undefined ? { address: address ? address.trim() : null } : {}),
      ...(department ? { department: department.trim() } : {}),
      ...(designation ? { designation: designation.trim() } : {})
    },
    include: {
      user: {
        select: { id: true, email: true, role: true }
      },
      payrolls: {
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1
      }
    }
  });

  return updated;
};

/**
 * Update/Create Payroll Structure for Employee (HR-only)
 * @param {string} employeeId
 * @param {object} data - { basicSalary, allowances, deductions }
 */
const updateEmployeePayrollByHR = async (employeeId, data) => {
  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) {
    const error = new Error('Employee not found');
    error.statusCode = 404;
    throw error;
  }

  const basic = Math.max(0, parseFloat(data.basicSalary) || 25000);
  const allowances = Math.max(0, parseFloat(data.allowances) || 12500);
  const deductions = Math.max(0, parseFloat(data.deductions) || 3200);
  const net = basic + allowances - deductions;

  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const payroll = await prisma.payroll.upsert({
    where: {
      employeeId_month_year: {
        employeeId,
        month: currentMonth,
        year: currentYear
      }
    },
    update: {
      basicSalary: basic,
      allowances: allowances,
      deductions: deductions,
      netSalary: net
    },
    create: {
      employeeId,
      month: currentMonth,
      year: currentYear,
      basicSalary: basic,
      allowances: allowances,
      deductions: deductions,
      netSalary: net,
      status: 'PROCESSED'
    }
  });

  return payroll;
};

/**
 * Create a new employee account by HR
 * @param {object} data - { email, firstName, lastName, department, designation, employeeCode, password }
 * @param {string} ipAddress
 */
const createEmployeeByHR = async (data, ipAddress = null) => {
  const { email, firstName, lastName, department, designation } = data || {};

  if (!email || !firstName || !lastName || !department || !designation) {
    const error = new Error('Required fields: email, firstName, lastName, department, designation');
    error.statusCode = 400;
    throw error;
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    const error = new Error('Invalid email format');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const code = data.employeeCode?.trim() || `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
  const rawPassword = data.password?.trim() || `Dayflow@${Math.floor(1000 + Math.random() * 9000)}`;

  if (rawPassword.length < 6) {
    const error = new Error('Password must be at least 6 characters long');
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existingUser) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  const existingCode = await prisma.employee.findUnique({ where: { employeeCode: code } });
  if (existingCode) {
    const error = new Error('An employee with this employee code already exists');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(rawPassword);

  const result = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        role: 'EMPLOYEE'
      }
    });

    const newEmp = await tx.employee.create({
      data: {
        userId: newUser.id,
        employeeCode: code,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate: new Date()
      }
    });

    const basic = 25000;
    const allowances = 12500;
    const deductions = 3200;
    const net = basic + allowances - deductions;

    await tx.payroll.create({
      data: {
        employeeId: newEmp.id,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        basicSalary: basic,
        allowances: allowances,
        deductions: deductions,
        netSalary: net,
        status: 'PROCESSED'
      }
    });

    await tx.activityLog.create({
      data: {
        userId: newUser.id,
        action: 'EMPLOYEE_CREATED_BY_HR',
        details: `HR created employee account for ${normalizedEmail} (Code: ${code})`,
        ipAddress
      }
    });

    return { user: newUser, employee: newEmp };
  });

  return {
    employee: result.employee,
    generatedCredentials: {
      email: normalizedEmail,
      password: rawPassword,
      employeeCode: code
    }
  };
};

module.exports = {
  getSelfProfile,
  updateSelfProfile,
  getAllEmployees,
  getEmployeeById,
  updateEmployeeByHR,
  updateEmployeePayrollByHR,
  createEmployeeByHR
};
