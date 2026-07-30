const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const Escalation = require("../models/Escalation");

router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Admin only",
      });
    }

  const escalations = (await Escalation.find({
  dismissed: false,
})
  .populate({
    path: "request",
    populate: [
      {
        path: "user",
        select: "name email",
      },
      {
        path: "assignedTo",
        select: "name email",
      },
    ],
  })
  .sort({ createdAt: -1 }))
  .filter(e => e.request);
     
console.log(
  JSON.stringify(escalations, null, 2)
);
    res.json(escalations);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
router.delete("/clear-all", auth, async (req, res) => {
  try {
    await Escalation.updateMany(
  {},
  {
    dismissed: true,
  }
);

    res.json({
      message: "All escalations cleared successfully.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
module.exports = router;