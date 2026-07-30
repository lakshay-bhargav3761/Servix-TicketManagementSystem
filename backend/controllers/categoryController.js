const Category = require("../models/Category");

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.json(categories.map((c) => c.name));
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Category name required",
      });
    }

    const trimmedName = name.trim();

    const exists = await Category.findOne({
      name: { $regex: `^${trimmedName}$`, $options: "i" },
    });

    if (exists) {
      return res.status(200).json(exists);
    }

    const category = await Category.create({
      name: trimmedName,
    });

    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

module.exports = {
  getCategories,
  createCategory,
};