const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendError } = require("../utils/response");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return sendError(res, 401, "Access denied. No token provided.");
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return sendError(res, 401, "Token has expired. Please log in again.");
      }
      return sendError(res, 401, "Invalid token. Authentication failed.");
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return sendError(res, 401, "User associated with this token no longer exists.");
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return sendError(res, 500, "Internal server error during authentication.");
  }
};

module.exports = { protect };