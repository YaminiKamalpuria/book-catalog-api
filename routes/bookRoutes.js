const express = require("express");
const router = express.Router();

const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

const { protect } = require("../middleware/auth");
const { validateCreateBook, validateUpdateBook } = require("../middleware/validate");

router.get("/", getAllBooks);
router.get("/:id", getBookById);
router.post("/", protect, validateCreateBook, createBook);
router.put("/:id", protect, validateUpdateBook, updateBook);
router.delete("/:id", protect, deleteBook);

module.exports = router;