const { sendError } = require("../utils/response");

const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.name}: ${err.message}`);

  if (err.name === "CastError" && err.kind === "ObjectId") {
    return sendError(res, 400, "Invalid ID format provided.");
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, 409, `An account with this ${field} already exists.`);
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, 400, "Validation failed.", errors);
  }

  if (err.name === "JsonWebTokenError") {
    return sendError(res, 401, "Invalid token.");
  }

  if (err.name === "TokenExpiredError") {
    return sendError(res, 401, "Token has expired.");
  }

  return sendError(res, 500, "An unexpected error occurred. Please try again later.");
};

module.exports = errorHandler;