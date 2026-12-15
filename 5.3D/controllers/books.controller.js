const booksService = require("../services/books.service");

const allowedFields = [
  "id",
  "title",
  "author",
  "year",
  "genre",
  "summary",
  "price",
];

function validateInput(data, isUpdate = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object";
  }

  const keys = Object.keys(data);

  for (const key of keys) {
    if (!allowedFields.includes(key)) {
      return `Unexpected field: ${key}`;
    }
  }

  if (isUpdate && keys.includes("id")) {
    return "Book ID cannot be changed";
  }

  if (keys.length === 0) {
    return "Request body cannot be empty";
  }

  for (const key of keys) {
    const value = data[key];

    if (key === "year") {
      if (typeof value !== "number" || !Number.isInteger(value)) {
        return "Year must be an integer";
      }
    } else {
      if (typeof value !== "string") {
        return `${key} must be a string`;
      }
    }
  }

  if (keys.includes("price") && !/^\d+(\.\d{1,2})?$/.test(data.price)) {
    return "Price must be a decimal string with at most two decimal places";
  }

  return null;
}

function handleError(error, res) {
  if (error.code === 11000) {
    return res.status(409).json({
      message: "Book ID already exists",
    });
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError" ||
    error.name === "StrictModeError"
  ) {
    return res.status(400).json({
      message: error.message,
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Internal server error",
  });
}

async function getAllBooks(req, res) {
  try {
    const books = await booksService.getAllBooks();
    return res.status(200).json(books);
  } catch (error) {
    return handleError(error, res);
  }
}

async function getBookById(req, res) {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    return res.status(200).json(book);
  } catch (error) {
    return handleError(error, res);
  }
}

async function createBook(req, res) {
  try {
    const validationError = validateInput(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const book = await booksService.createBook(req.body);

    return res.status(201).json(book);
  } catch (error) {
    return handleError(error, res);
  }
}

async function updateBook(req, res) {
  try {
    const validationError = validateInput(req.body, true);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const book = await booksService.updateBook(req.params.id, req.body);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    return res.status(200).json(book);
  } catch (error) {
    return handleError(error, res);
  }
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
};
