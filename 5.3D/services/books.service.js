const Book = require("../models/book.model");

async function getAllBooks() {
  return await Book.find({}).sort({ id: 1 }).select("-_id -__v").lean();
}

async function getBookById(id) {
  return await Book.findOne({ id }).select("-_id -__v").lean();
}

async function createBook(data) {
  const book = new Book(data);
  return await book.save();
}

async function updateBook(id, data) {
  return await Book.findOneAndUpdate(
    { id },
    { $set: data },
    {
      new: true,
      runValidators: true,
      strict: "throw",
    },
  )
    .select("-_id -__v")
    .lean();
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
};
