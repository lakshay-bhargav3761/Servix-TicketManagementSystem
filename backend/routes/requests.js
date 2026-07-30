const Notification = require("../models/Notification");
const Escalation = require("../models/Escalation");
const Activity = require("../models/Activity");
const multer = require("multer");
const path = require("path");
const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const SlaRule = require("../models/SlaRule");
const auth = require("../middleware/authMiddleware");
const User = require("../models/User");
async function updateSlaAndNotify(request) {
  const rule = await SlaRule.findOne({
    category: request.category,
    priority: request.priority,
  });

  const warningThreshold = rule?.warningThreshold || 10;

  const newStatus = getSlaStatus(
    request.deadline,
    warningThreshold
  );

  // Update SLA status if needed
  if (newStatus !== request.slaStatus) {
    request.slaStatus = newStatus;
    await request.save();
  }

  // Stop if not overdue
  if (newStatus !== "Overdue") return;

  // Check for existing escalation
const escalationExists = await Escalation.findOne({
  request: request._id,
});

  if (escalationExists) return;

  // Create escalation
  await Escalation.create({
    request: request._id,
    level: 1,
    message: `Request ${request.reqId} has exceeded its SLA deadline.`,
  });

  // Notify request creator
  await Notification.create({
    user: request.user,
    title: "Request Overdue",
    message: `Your request ${request.reqId} has exceeded its SLA deadline.`,
    request: request._id,
    type: "overdue",
  });

  // Notify assigned staff
  if (request.assignedTo) {
    await Notification.create({
      user: request.assignedTo,
      title: "Assigned Request Overdue",
      message: `Request ${request.reqId} assigned to you is now overdue.`,
      request: request._id,
      type: "overdue",
    });
  }

  // Notify all admins
  const admins = await User.find({ role: "Admin" });

  for (const admin of admins) {
    await Notification.create({
      user: admin._id,
      title: "SLA Escalation",
      message: `Request ${request.reqId} requires immediate attention.`,
      request: request._id,
      type: "overdue",
    });
  }
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        path.extname(file.originalname)
    );
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024,
  },
});
/* ================= SLA HELPERS ================= */

// Calculate deadline based on SLA rule
async function getDeadline(category, priority) {
  const rule = await SlaRule.findOne({ category, priority });
  const hours = rule?.allowedTime || 24; // fallback
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}
async function getLeastLoadedStaff() {
  const staff = await User.aggregate([
   {
  $match: {
    role: "Staff",
    availability: "Available",
  },
},
    {
      $lookup: {
        from: "requests",
        localField: "_id",
        foreignField: "assignedTo",
        as: "assignedRequests"
      }
    },
    {
      $addFields: {
        activeCount: {
          $size: {
            $filter: {
              input: "$assignedRequests",
              as: "r",
              cond: { $ne: ["$$r.status", "Resolved"] }
            }
          }
        }
      }
    },
    { $sort: { activeCount: 1, _id: 1 } },
    { $limit: 1 }
  ]);

  return staff.length ? staff[0] : null;
}


// Calculate SLA status
function getSlaStatus(deadline, warningHours) {
  if (!deadline) return "Within";

  const diffHrs = (deadline - new Date()) / (1000 * 60 * 60);

  if (diffHrs <= 0) return "Overdue";
if (diffHrs <= warningHours) return "Due Soon";
  return "Within";
}

/* ================= CREATE REQUEST (USER) ================= */
router.post(
  "/",
  auth,
  upload.array("attachments", 3),
  async (req, res) => {
  try {
    const { title, category, priority, description } = req.body;

    if (!title || !category || !priority || !description) {
      return res.status(400).json({ message: "All fields required" });
    }

    const count = await Request.countDocuments();
    const reqId = "REQ" + String(count + 1).padStart(3, "0");

    // Fetch SLA rule
    const rule = await SlaRule.findOne({ category, priority });

    // Notify admin if no SLA rule exists
if (!rule) {

  const admins = await User.find({
    role: "Admin",
  });

  for (const admin of admins) {

    const existingNotification = await Notification.findOne({
      user: admin._id,
     title: "SLA Rule Required",
      message: {
        $regex: category,
        $options: "i",
      },
    });

    if (!existingNotification) {

      await Notification.create({
        user: admin._id,
       title: "SLA Rule Required",
        message: `A request was created with the category "${category}". Please configure SLA rules for this category.`,
        type: "sla",
      });

    }

  }

}

    const allowedTime = rule?.allowedTime || 24;
    const warningThreshold = rule?.warningThreshold || 10;

    const deadline = new Date(
      Date.now() + allowedTime * 60 * 60 * 1000
    );

    const slaStatus = getSlaStatus(deadline, warningThreshold);

   // 🔥 AUTO ASSIGN STAFF
const staff = await getLeastLoadedStaff();

const attachments =
  req.files?.map(
    (file) => "/uploads/" + file.filename
  ) || [];
console.log("Before Request.create");
const request = await Request.create({

  reqId,

  title,

  category,

  priority,

  description,

  status: staff
    ? "Open"
    : "Waiting for Assignment",

  user: req.user.id,

  assignedTo: staff
    ? staff._id
    : null,

  deadline,

  slaStatus,

  attachments,

});
console.log("After Request.create");
console.log("Before Activity.create");

try {
  await Activity.create({
    request: request._id,
    performedBy: req.user.id,
    action: "Request Created",
    details: "Request submitted successfully.",
  });

  console.log("✅ Activity Created Successfully");

} catch (err) {
  console.error("❌ Activity Create Error");
  console.error(err);
}

console.log("After Activity.create");
if (staff) {
  await Activity.create({
    request: request._id,
    performedBy: staff._id,
    action: "Assigned",
    details: `Automatically assigned to ${staff.name}.`,
  });
}
// Notify request creator
await Notification.create({
  user: request.user,
  title: "Request Created",
  message: `Your request ${request.reqId} has been submitted successfully.`,
  request: request._id,
  type: "created",
});

if (staff) {

  await Notification.create({
    user: staff._id,
    title: "New Request Assigned",
    message: `Request ${request.reqId} has been assigned to you.`,
    request: request._id,
    type: "assigned",
  });

} 
const currentUser = await User.findById(req.user.id);
const admins = await User.find({
  role: "Admin",
});

for (const admin of admins) {

  await Notification.create({

    user: admin._id,

    title: staff
      ? "New Request"
      : "Waiting Assignment",

   message: staff
  ? `${currentUser.name} created request ${request.reqId}.`
  : `${request.reqId} is waiting for manual assignment because no staff are currently available.`,

    request: request._id,

    type: "created",

  });

}

    res.status(201).json(request);
  } catch (err) {
    console.error("CREATE REQUEST ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= USER DASHBOARD ================= */
router.get("/user", auth, async (req, res) => {
const requests = await Request.find({
  user: req.user.id,
  status: { $ne: "Cancelled" },
})
.populate("user", "name")
.populate("assignedTo", "name")
.sort({ createdAt: -1 });
for (const r of requests) {
  await updateSlaAndNotify(r);
}

  res.json(requests);
});

/* ================= STAFF DASHBOARD ================= */
router.get("/assigned", auth, async (req, res) => {
  if (req.user.role !== "Staff") {
    return res.status(403).json({
      message: "Staff only",
    });
  }

const requests = await Request.find({
  assignedTo: req.user.id,
})
.populate("user", "name")
.populate("assignedTo", "name")
.sort({ createdAt: -1 });

  // Update SLA status
for (const r of requests) {
  await updateSlaAndNotify(r);
}
  res.json(requests);
});
/* ================= ADMIN DASHBOARD ================= */
router.get("/admin", auth, async (req, res) => {
  console.log("✅ /admin route hit");
  if (req.user.role !== "Admin") {
    return res.status(403).json({
      message: "Access denied",
    });
  }

const page = Number(req.query.page) || 1;
const limit = Number(req.query.limit) || 10;
const skip = (page - 1) * limit;

const total = await Request.countDocuments();

const requests = await Request.find()
  .populate("assignedTo", "name")
  .populate("user", "name")
  .sort({ createdAt: -1})
  .skip(skip)
  .limit(limit);
  for (const request of requests) {

const rule = await SlaRule.findOne({
    category: request.category,
    priority: request.priority,
});

request._doc.needsSlaRule = !rule;

}
console.log("Requests found:", requests.length);

for (const r of requests) {
  console.log("Checking:", r.reqId);
  await updateSlaAndNotify(r);
}

 res.json({
  requests,
  total,
  page,
  totalPages: Math.ceil(total / limit),
});
});
/* ================= VIEW ONE ================= */
router.get("/one/:id", auth, async (req, res) => {
  try {

    const request = await Request.findById(req.params.id)

      .populate("user", "name email")

      .populate("assignedTo", "name email");

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    res.json(request);

  } catch (err) {

    res.status(500).json({
      message: "Server Error",
    });

  }
});
/* ================= UPDATE STATUS ================= */
router.put("/update-status/:id", auth, async (req, res) => {
  const { status, notes } = req.body;

  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({
      message: "Request not found",
    });
  }

  const oldStatus = request.status;

  request.status = status;

  // Save resolution notes (if any)
  if (notes) {
    request.resolutionNotes = notes;

    await Activity.create({
      request: request._id,
      performedBy: req.user.id,
      action: "Resolution Notes Added",
      details: notes,
    });
  }

  await request.save();
  await Notification.create({
  user: request.user,
  title: "Status Updated",
  message: `Your request ${request.reqId} is now ${status}.`,
  request: request._id,
  type: status === "Resolved" ? "resolved" : "assigned",
});
if (request.assignedTo) {
  await Notification.create({
    user: request.assignedTo,
    title: "Request Updated",
    message: `Request ${request.reqId} status changed to ${status}.`,
    request: request._id,
    type: "assigned",
  });
}
const admins = await User.find({
  role: "Admin",
});

for (const admin of admins) {
  await Notification.create({
    user: admin._id,
    title: "Request Updated",
    message: `${request.reqId} changed to ${status}.`,
    request: request._id,
    type: status === "Resolved"
      ? "resolved"
      : "assigned",
  });
}

  // Save status change activity
  if (oldStatus !== status) {
    await Activity.create({
      request: request._id,
      performedBy: req.user.id,
      action: "Status Updated",
      details: `${oldStatus} → ${status}`,
    });
  }

  // Save resolution activity
  if (status === "Resolved") {
    await Activity.create({
      request: request._id,
      performedBy: req.user.id,
      action: "Request Resolved",
      details: "Request marked as resolved.",
    });
  }

  res.json({
    message: "Status updated",
  });
});
/* ================= CANCEL (USER) ================= */
router.delete("/cancel/:id", auth, async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({ message: "Not found" });
  }

  if (request.user.toString() !== req.user.id) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  // Don't delete the request
  request.status = "Cancelled";
  request.slaStatus = "Cancelled"; // Optional but recommended

  await request.save();

  res.json({
    message: "Request cancelled successfully.",
  });
});
/* ================= REASSIGN REQUEST (ADMIN) ================= */

router.put("/reassign/:id", auth, async (req, res) => {

  try {

    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Admin only",
      });
    }

    const { staffId } = req.body;

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    const oldStaff = request.assignedTo;

    // Find SLA Rule
    const rule = await SlaRule.findOne({
      category: request.category,
      priority: request.priority,
    });

    const allowedTime = rule?.allowedTime || 24;

    const warningThreshold =
      rule?.warningThreshold || 10;

    // Change Staff
    request.previousAssignee = oldStaff;

request.assignedTo = staffId;

// If the request was waiting, make it Open again
request.status = "Open";

request.isReassigned = true;

request.reassigned = true;

request.reassignedAt = new Date();

request.previousStaff = oldStaff || null;

    // Reset deadline
    request.deadline = new Date(
      Date.now() +
      allowedTime * 60 * 60 * 1000
    );

    request.slaStatus = getSlaStatus(
      request.deadline,
      warningThreshold
    );

    await request.save();

    // Resolve escalation
    await Escalation.updateMany(
      {
        request: request._id,
        resolved: false,
      },
      {
        resolved: true,
      }
    );

    // Activity
    await Activity.create({
      request: request._id,
      performedBy: req.user.id,
      action: "Request Reassigned",
      details: "Admin reassigned request.",
    });

    // Notify Old Staff
    if (oldStaff) {

      await Notification.create({

        user: oldStaff,

        title: "Request Reassigned",

        message:
          `${request.reqId} has been reassigned to another staff member.`,

        request: request._id,

        type: "reassigned",

      });

    }

    // Notify New Staff

    await Notification.create({

      user: staffId,

      title: "New Reassigned Request",

      message:
        `${request.reqId} has been reassigned to you.`,

      request: request._id,

      type: "reassigned",

    });

    // Notify User

    await Notification.create({

      user: request.user,

      title: "Request Reassigned",

      message:
        `Your request ${request.reqId} has been reassigned.`,

      request: request._id,

      type: "reassigned",

    });

    res.json({
      message: "Request reassigned successfully",
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server Error",
    });

  }

});
module.exports = router;
