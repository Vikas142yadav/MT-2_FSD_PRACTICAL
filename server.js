const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/libraryDB";

app.use(express.json());

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    publishedYear: { type: Number, required: true, validate: Number.isInteger },
  },
  { versionKey: false },
);

const Book = mongoose.model("Book", bookSchema);
const allowedFields = ["title", "author", "genre", "publishedYear"];

function validateBookInput(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object.";
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !allowedFields.includes(key))) {
    return `Only these fields are allowed: ${allowedFields.join(", ")}.`;
  }
  if (keys.length === 0) {
    return "At least one book field is required.";
  }

  for (const field of allowedFields) {
    if (!partial && !Object.prototype.hasOwnProperty.call(body, field)) {
      return `The ${field} field is required.`;
    }

    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      continue;
    }

    if (field === "publishedYear") {
      if (!Number.isInteger(body[field])) {
        return "publishedYear must be an integer.";
      }
    } else if (typeof body[field] !== "string" || !body[field].trim()) {
      return `${field} must be a non-empty string.`;
    }
  }

  return null;
}

app.post("/books", async (req, res, next) => {
  const validationError = validateBookInput(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const book = await Book.create(req.body);
    return res.status(201).json(book);
  } catch (error) {
    return next(error);
  }
});

app.get("/books", async (_req, res, next) => {
  try {
    const books = await Book.find();
    return res.status(200).json(books);
  } catch (error) {
    return next(error);
  }
});

app.put("/books/:id", async (req, res, next) => {
  const validationError = validateBookInput(req.body, { partial: true });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!book) {
      return res.status(404).json({ error: "Book not found." });
    }
    return res.status(200).json(book);
  } catch (error) {
    return next(error);
  }
});

app.delete("/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ error: "Book not found." });
    }
    return res.status(200).json({ message: "Book deleted successfully.", book });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: "Invalid book ID." });
  }

  console.error(error);
  return res.status(500).json({ error: "Internal server error." });
});

async function startServer() {
  await mongoose.connect(MONGODB_URI);
  return app.listen(PORT, () => {
    console.log(`Library API listening on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Failed to connect to MongoDB:", error);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
