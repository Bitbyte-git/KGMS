const success = (res, data = null, message = 'Success', arg4 = null, arg5 = null) => {
  let statusCode = 200;
  let meta = {};

  if (typeof arg4 === 'number') {
    statusCode = arg4;
    if (arg5 && typeof arg5 === 'object') meta = arg5;
  } else if (arg4 && typeof arg4 === 'object') {
    meta = arg4;
    if (typeof arg5 === 'number') statusCode = arg5;
  } else if (typeof arg5 === 'number') {
    statusCode = arg5;
  }

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(meta && typeof meta === 'object' && Object.keys(meta).length > 0 && { meta }),
  });
};

const error = (res, message = 'An error occurred', statusCode = 400, errors = [], code = 'ERROR') => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    code,
  });
};

module.exports = { success, error };
