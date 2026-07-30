const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const Request = require("../models/Request");

const {
  createCategory,
} = require("../controllers/categoryController");

/* ===========================================
   GET ALL UNIQUE CATEGORIES USED IN REQUESTS
   =========================================== */

router.get("/", auth, async (req, res) => {
  try {
    const categories = await Request.distinct("category");

    res.json(categories.sort());
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ===========================================
   CREATE CATEGORY (Optional)
   =========================================== */

router.post("/", auth, createCategory);

module.exports = router;