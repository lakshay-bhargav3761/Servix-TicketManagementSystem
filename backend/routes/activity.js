const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const Activity = require("../models/Activity");

/* =========================
   STAFF RECENT UPDATES
   ========================= */

router.get("/staff", auth, async (req, res) => {
  try {
    if (req.user.role !== "Staff") {
      return res.status(403).json({
        message: "Staff only",
      });
    }

    console.log("========== STAFF ACTIVITY ==========");
    console.log("Logged in Staff:", req.user.id);

    const activities = await Activity.find({
      performedBy: req.user.id,
    })
      .populate("request", "reqId")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 })
      .limit(8);

    console.log("Activities Found:", activities.length);

    res.json(activities);
  } catch (err) {
    console.error("STAFF ACTIVITY ERROR");
    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* =========================
   REQUEST ACTIVITY TIMELINE
   ========================= */

router.get("/:requestId", auth, async (req, res) => {
  try {
    console.log("Activity Request:", req.params.requestId);

    const activities = await Activity.find({
      request: req.params.requestId,
    })
      .populate("performedBy", "name")
      .sort({ createdAt: 1 });

    console.log("Activities Found:", activities.length);

    res.json(activities);
  } catch (err) {
    console.error("ACTIVITY ROUTE ERROR");
    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

module.exports = router;