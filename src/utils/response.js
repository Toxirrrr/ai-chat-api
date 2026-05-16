export const success = (res, data = {}, status = 200) =>
  res.status(status).json({ success: true, data });

export const failure = (res, message = 'Internal server error', status = 500) =>
  res.status(status).json({ success: false, message });
