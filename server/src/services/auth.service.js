const prisma = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');

// Simple Email Validation Regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Register a new employee user account
 */
const register = async (data, ipAddress = null) => {
  const { email, password, firstName, lastName, employeeCode, department, designation } = data;

  // 1. Validation: Required fields
  if (!email || !password || !firstName || !lastName || !employeeCode || !department || !designation) {
    const error = new Error('All fields are required: email, password, firstName, lastName, employeeCode, department, designation');
    error.statusCode = 400;
    throw error;
  }

  // 2. Validation: Email format
  if (!EMAIL_REGEX.test(email.trim())) {
    const error = new Error('Invalid email format');
    error.statusCode = 400;
    throw error;
  }

  // 3. Validation: Password strength (min 6 chars)
  if (password.length < 6) {
    const error = new Error('Password must be at least 6 characters long');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedEmployeeCode = employeeCode.trim();

  // 4. Duplicate checks
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail }
  });

  if (existingUser) {
    const error = new Error('An account with this email already exists');
    error.statusCode = 409;
    throw error;
  }

  const existingEmployee = await prisma.employee.findUnique({
    where: { employeeCode: normalizedEmployeeCode }
  });

  if (existingEmployee) {
    const error = new Error('An employee with this employee code already exists');
    error.statusCode = 409;
    throw error;
  }

  // 5. Password Hashing
  const passwordHash = await hashPassword(password);

  // 6. Prisma Transaction: Create User & Employee
  const result = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        role: 'EMPLOYEE' // Client cannot choose HR role during public registration
      }
    });

    const newEmployee = await tx.employee.create({
      data: {
        userId: newUser.id,
        employeeCode: normalizedEmployeeCode,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        department: department.trim(),
        designation: designation.trim(),
        joiningDate: new Date()
      }
    });

    // 7. Audit Logging
    await tx.activityLog.create({
      data: {
        userId: newUser.id,
        action: 'USER_REGISTERED',
        details: `Employee account created for ${normalizedEmail} (Code: ${normalizedEmployeeCode})`,
        ipAddress
      }
    });

    return { user: newUser, employee: newEmployee };
  });

  // 8. Generate JWT Token
  const token = generateToken({ id: result.user.id, role: result.user.role });

  // 9. Format Safe Response (Never include passwordHash)
  return {
    token,
    user: {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      isActive: result.user.isActive,
      createdAt: result.user.createdAt,
      employee: {
        id: result.employee.id,
        employeeCode: result.employee.employeeCode,
        firstName: result.employee.firstName,
        lastName: result.employee.lastName,
        department: result.employee.department,
        designation: result.employee.designation,
        joiningDate: result.employee.joiningDate
      }
    }
  };
};

/**
 * Login user account
 */
const login = async ({ email, password }, ipAddress = null) => {
  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Find user with employee profile
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { employee: true }
  });

  if (!user || !user.isActive) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);

  if (!isPasswordValid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Audit Logging
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGGED_IN',
      details: `Successful login for ${normalizedEmail}`,
      ipAddress
    }
  });

  // Generate Token
  const token = generateToken({ id: user.id, role: user.role });

  // Format Safe Response
  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      employee: user.employee ? {
        id: user.employee.id,
        employeeCode: user.employee.employeeCode,
        firstName: user.employee.firstName,
        lastName: user.employee.lastName,
        department: user.employee.department,
        designation: user.employee.designation,
        joiningDate: user.employee.joiningDate
      } : null
    }
  };
};

/**
 * Fetch authenticated current user profile
 */
const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { employee: true }
  });

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 44;
    throw error;
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    employee: user.employee ? {
      id: user.employee.id,
      employeeCode: user.employee.employeeCode,
      firstName: user.employee.firstName,
      lastName: user.employee.lastName,
      department: user.employee.department,
      designation: user.employee.designation,
      joiningDate: user.employee.joiningDate
    } : null
  };
};

module.exports = {
  register,
  login,
  getCurrentUser
};
