const Book = require("./models/book.model");

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const booksRoutes = require("./routes/books.routes");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/books", booksRoutes);

app.get("/api/integrity-check42", (req, res) => {
  res.status(204).end();
});

mongoose
  .connect("mongodb://localhost:27017/booksDB", {
    family: 4,
  })
  .then(async () => {
    await Book.init();

    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });
