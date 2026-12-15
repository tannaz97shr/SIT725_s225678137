const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      match: [/^b[0-9]{1,20}$/, "ID must start with b followed by 1–20 digits"],
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 250,
    },

    author: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    year: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: function (value) {
          return Number.isInteger(value) && value <= new Date().getFullYear();
        },
        message: "Year must be an integer and cannot be in the future",
      },
    },

    genre: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 80,
    },

    summary: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      validate: {
        validator: function (value) {
          if (!value) return false;

          const text = value.toString();
          const amount = Number(text);

          return (
            /^\d+(\.\d{1,2})?$/.test(text) &&
            Number.isFinite(amount) &&
            amount >= 0 &&
            amount <= 9999.99
          );
        },
        message:
          "Price must be between 0 and 9999.99 AUD with at most two decimal places",
      },
    },
  },
  {
    strict: "throw",
  },
);

module.exports = mongoose.model("Book", bookSchema);
