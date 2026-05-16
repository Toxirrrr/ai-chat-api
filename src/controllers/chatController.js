import * as chatService from '../services/chatService.js';
import { success } from '../utils/response.js';

export const create = async (req, res) => {
  const { userMessage, model } = req.body ?? {};
  const message = await chatService.sendMessage(userMessage, model);
  return success(res, { message }, 201);
};

export const list = async (req, res) => {
  const data = await chatService.listMessages(req.query);
  return success(res, data);
};

export const getOne = async (req, res) => {
  const message = await chatService.getMessage(req.params.id);
  return success(res, { message });
};

export const favorite = async (req, res) => {
  const message = await chatService.setFavorite(req.params.id, req.body ?? {});
  return success(res, { message });
};

export const remove = async (req, res) => {
  const data = await chatService.deleteMessage(req.params.id);
  return success(res, data);
};

export const search = async (req, res) => {
  const data = await chatService.searchMessages(req.query);
  return success(res, data);
};

export const stats = async (req, res) => {
  const data = await chatService.getStats();
  return success(res, data);
};
