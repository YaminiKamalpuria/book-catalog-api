const { body, validationResult } = require("express-validator");
const { sendError } = require("../utils/response");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(
      res,
      400,
      "Validation failed. Please check your input.",
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
};

const validateRegister = [
  body("name").trim().notEmpty().withMessage("Name is required.")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters."),
  body("email").trim().notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required.")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters.")
    .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter.")
    .matches(/[0-9]/).withMessage("Password must contain at least one number."),
  handleValidationErrors,
];

const validateLogin = [
  body("email").trim().notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
  handleValidationErrors,
];

const validateCreateBook = [
  body("title").trim().notEmpty().withMessage("Title is required.")
    .isLength({ max: 200 }).withMessage("Title cannot exceed 200 characters."),
  body("author").trim().notEmpty().withMessage("Author is required.")
    .isLength({ min: 2, max: 100 }).withMessage("Author name must be between 2 and 100 characters."),
  body("genre").trim().notEmpty().withMessage("Genre is required.")
    .isLength({ max: 50 }).withMessage("Genre cannot exceed 50 characters."),
  body("price").notEmpty().withMessage("Price is required.")
    .isFloat({ min: 0 }).withMessage("Price must be a non-negative number."),
  body("inStock").optional().isBoolean().withMessage("inStock must be a boolean value."),
  handleValidationErrors,
];

const validateUpdateBook = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty.")
    .isLength({ max: 200 }).withMessage("Title cannot exceed 200 characters."),
  body("author").optional().trim().notEmpty().withMessage("Author cannot be empty.")
    .isLength({ min: 2, max: 100 }).withMessage("Author name must be between 2 and 100 characters."),
  body("genre").optional().trim().notEmpty().withMessage("Genre cannot be empty.")
    .isLength({ max: 50 }).withMessage("Genre cannot exceed 50 characters."),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price must be a non-negative number."),
  body("inStock").optional().isBoolean().withMessage("inStock must be a boolean value."),
  handleValidationErrors,
];

module.exports = { validateRegister, validateLogin, validateCreateBook, validateUpdateBook };