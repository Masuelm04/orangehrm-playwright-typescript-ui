import 'dotenv/config';

export const environment = {
  baseURL: process.env.ORANGEHRM_BASE_URL ?? 'http://localhost:8080',
  username: process.env.ORANGEHRM_USERNAME?.trim() ?? '',
  password: process.env.ORANGEHRM_PASSWORD?.trim() ?? '',
};