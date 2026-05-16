import * as healthService from '../services/healthService.js';
import { success } from '../utils/response.js';

export const health = async (req, res) => {
  const data = await healthService.getHealth();
  return success(res, data);
};

export const dbHealth = async (req, res) => {
  const data = await healthService.getDbHealth();
  return success(res, data);
};
