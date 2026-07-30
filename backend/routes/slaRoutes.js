const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const SlaRule = require("../models/SlaRule");
const Request = require("../models/Request");
const Escalation = require("../models/Escalation");
const Notification = require("../models/Notification");
const User = require("../models/User");

/* ================= HELPER: SLA STATUS ================= */
function getSlaStatus(deadline, warningHours) {
  const diffHrs = (deadline - new Date()) / (1000 * 60 * 60);

  if (diffHrs <= 0) return "Overdue";
  if (diffHrs <= warningHours) return "Due Soon";
  return "Within";
}

/* ================= HELPER: RECALCULATE DEADLINES ================= */
async function recalculateDeadlines(category, priority, allowedTime, warningThreshold) {
  // Update only active requests (not resolved)
  const requests = await Request.find({
    category,
    priority,
    status: { $ne: "Resolved" }
  });

  for (const r of requests) {
    const newDeadline = new Date(
      r.createdAt.getTime() + allowedTime * 60 * 60 * 1000
    );

   r.deadline = newDeadline;

const newStatus = getSlaStatus(newDeadline, warningThreshold);

// If the request has just become overdue, create an escalation
if (
  newStatus === "Overdue" &&
  r.slaStatus !== "Overdue"
) {
  const alreadyEscalated = await Escalation.findOne({
    request: r._id,
    resolved: false,
  });

  if (!alreadyEscalated) {
    await Escalation.create({
      request: r._id,
      message: `Request ${r.reqId} has exceeded its SLA deadline.`,
    });
    // Notify the request creator
await Notification.create({
  user: r.user,
  title: "Request Overdue",
  message: `Your request ${r.reqId} has exceeded its SLA deadline.`,
  type: "overdue",
  request: r._id,
});

// Notify assigned staff
if (r.assignedTo) {
  await Notification.create({
    user: r.assignedTo,
    title: "Assigned Request Overdue",
    message: `Request ${r.reqId} assigned to you is now overdue.`,
    type: "overdue",
    request: r._id,
  });
}

// Notify every admin
const admins = await User.find({
  role: "Admin",
});

for (const admin of admins) {
  await Notification.create({
    user: admin._id,
    title: "SLA Escalation",
    message: `Request ${r.reqId} requires immediate attention.`,
    type: "overdue",
    request: r._id,
  });
}
  }
}

r.slaStatus = newStatus;

await r.save();
  }
}
router.get("/categories", async (req, res) => {
  try {

    const slaCategories = await SlaRule.distinct("category");
    const requestCategories = await Request.distinct("category");

    const categories = [
      ...new Set([
        ...slaCategories,
        ...requestCategories,
      ]),
    ];

    res.json(categories);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
router.get("/priorities/:category", async (req, res) => {
  try {

    const slaPriorities = await SlaRule.find({
      category: req.params.category,
    }).distinct("priority");

    const requestPriorities = await Request.find({
      category: req.params.category,
    }).distinct("priority");

    const priorities = [
      ...new Set([
        ...slaPriorities,
        ...requestPriorities,
      ]),
    ];

    res.json(priorities);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server Error",
    });
  }
});
/* ================= SAVE / UPDATE SLA RULE (ADMIN) ================= */
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const { category, priority, allowedTime, warningThreshold } = req.body;

    if (!category || !priority || !allowedTime || !warningThreshold) {
      return res.status(400).json({ message: "All fields required" });
    }

    // Save or update SLA rule
    const rule = await SlaRule.findOneAndUpdate(
      { category, priority },
      { allowedTime, warningThreshold },
      { upsert: true, new: true }
    );

    // 🔥 Recalculate deadlines for existing requests
    await recalculateDeadlines(
      category,
      priority,
      allowedTime,
      warningThreshold
    );

    res.json({
      message: "SLA rule saved and deadlines recalculated",
      rule
    });
  } catch (err) {
    console.error("SLA SAVE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= FETCH ALL SLA RULES ================= */
router.get("/", auth, async (req, res) => {
  try {
  const rules = await SlaRule.find().sort({
  category: 1,
  priority: 1,
});
    res.json(rules);
  } catch (err) {
    console.error("FETCH SLA RULES ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
