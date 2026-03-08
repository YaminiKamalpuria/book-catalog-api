const mongoose = require("mongoose");
const Book = require("../models/Book");
const { sendSuccess, sendError } = require("../utils/response");

const getAllBooks = async (req, res, next) => {
  try {
    const books = await Book.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, "Books retrieved successfully.", {
      count: books.length,
      books,
    });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid book ID format.");
    }

    const book = await Book.findById(id).populate("createdBy", "name email");
    if (!book) {
      return sendError(res, 404, "Book not found.");
    }

    return sendSuccess(res, 200, "Book retrieved successfully.", { book });
  } catch (error) {
    next(error);
  }
};

const createBook = async (req, res, next) => {
  try {
    const { title, author, genre, price, inStock } = req.body;

    const book = await Book.create({
      title,
      author,
      genre,
      price,
      inStock: inStock !== undefined ? inStock : true,
      createdBy: req.user._id,
    });

    return sendSuccess(res, 201, "Book created successfully.", { book });
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid book ID format.");
    }

    const book = await Book.findById(id);
    if (!book) {
      return sendError(res, 404, "Book not found.");
    }

    if (book.createdBy.toString() !== req.user._id.toString()) {
      return sendError(res, 403, "You are not authorized to update this book.");
    }

    const allowedFields = ["title", "author", "genre", "price", "inStock"];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (Object.keys(updates).length === 0) {
      return sendError(res, 400, "No valid fields provided for update.");
    }

    const updatedBook = await Book.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email");

    return sendSuccess(res, 200, "Book updated successfully.", { book: updatedBook });
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid book ID format.");
    }

    const book = await Book.findById(id);
    if (!book) {
      return sendError(res, 404, "Book not found.");
    }

    if (book.createdBy.toString() !== req.user._id.toString()) {
      return sendError(res, 403, "You are not authorized to delete this book.");
    }

    await book.deleteOne();

    return sendSuccess(res, 200, "Book deleted successfully.", null);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook };