import 'dotenv/config';

export const environment = {
  baseURL: process.env.ORANGEHRM_BASE_URL ?? 'http://localhost:8080',
  username: process.env.ORANGEHRM_USERNAME?.trim() ?? '',
  password: process.env.ORANGEHRM_PASSWORD?.trim() ?? '',
  employeeUsername: process.env.ORANGEHRM_EMPLOYEE_USERNAME?.trim() ?? '',
  employeePassword: process.env.ORANGEHRM_EMPLOYEE_PASSWORD?.trim() ?? '',
  leaveDate: process.env.ORANGEHRM_LEAVE_DATE ?? '',
  leaveExcessFrom: process.env.ORANGEHRM_LEAVE_EXCESS_FROM ?? '',
  leaveExcessTo: process.env.ORANGEHRM_LEAVE_EXCESS_TO ?? '',
};