const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Request = require("../models/Request");
const Notification = require("../models/Notification");
const SlaRule = require("../models/SlaRule");
const Activity = require("../models/Activity");
const auth = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

/* ================= REGISTER ================= */
router.post("/register", async (req, res) => {
  try {
    let { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    email = email.trim().toLowerCase();

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

const allowedRoles = ["User", "Staff", "Admin"];
const finalRole = allowedRoles.includes(role) ? role : "User";

const user = await User.create({
  name,
  email,
  password: hash,
  role: finalRole,
  availability: "Available",
});


    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

res.status(201).json({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    mobile: user.mobile || "",
    availability: user.availability,
  }
});

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ADMIN PROMOTE USER TO STAFF
router.put("/admin/make-staff/:id", auth, async (req, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Admin only" });
  }

 await User.findByIdAndUpdate(req.params.id, {
  role: "Staff",
  availability: "Available",
});

res.json({
  message: "User promoted to Staff"
});
}); 
/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    // ✅ NORMALIZE EMAIL
    email = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Compare password
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

res.json({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    mobile: user.mobile || "",
    availability: user.availability,
  }
});
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});
router.post("/send-otp", async (req, res) => {
  try {

    const { email } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this email.",
      });
    }

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    user.resetOTP = otp;

    user.resetOTPExpiry = new Date(
      Date.now() + 5 * 60 * 1000
    );

    await user.save();

    await sendEmail(
      user.email,
      "Servix Password Reset OTP",
      `Your OTP is ${otp}. It is valid for 5 minutes.`
    );

    res.json({
      message: "OTP sent successfully.",
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Server error",
    });

  }
});
router.post("/verify-otp", async (req, res) => {

  const { email, otp } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!user)
    return res.status(404).json({
      message: "User not found",
    });

  if (
    user.resetOTP !== otp ||
    user.resetOTPExpiry < new Date()
  ) {
    return res.status(400).json({
      message: "Invalid or expired OTP",
    });
  }

  res.json({
    message: "OTP Verified",
  });

});
router.post("/reset-password", async (req, res) => {

  const {
    email,
    otp,
    newPassword,
  } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (!user)
    return res.status(404).json({
      message: "User not found",
    });

  if (
    user.resetOTP !== otp ||
    user.resetOTPExpiry < new Date()
  ) {
    return res.status(400).json({
      message: "OTP expired."
    });
  }

  user.password = await bcrypt.hash(
    newPassword,
    10
  );

  user.resetOTP = "";

  user.resetOTPExpiry = null;

  await user.save();

  res.json({
    message: "Password reset successful.",
  });

});
/* ================= CHANGE PASSWORD ================= */
router.put("/change-password", auth, async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const correct = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!correct) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        message:
          "New password cannot be the same as the current password.",
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    res.json({
      message:
        "Password changed successfully.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
});
// GET ALL STAFF (ADMIN ONLY)
router.get("/admin/staff", auth, async (req, res) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Admin only" });
  }

const staff = await User.find(
  {
    role: "Staff",
    availability: "Available",
  },
  "name email mobile availability"
);

  res.json(staff);
});

/* ================= UPDATE PROFILE ================= */
router.put("/update-profile", auth, async (req, res) => {
  try {
    const { name, mobile, availability } = req.body;
    console.log("Request Body:", req.body);
console.log("Availability received:", availability);

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name) user.name = name;
    if (mobile !== undefined) user.mobile = mobile;
    if (
  availability &&
  user.role === "Staff"
) {
  user.availability = availability;
  console.log("User availability before save:", user.availability);
}
// STAFF GOING ON LEAVE
if (
  user.role === "Staff" &&
  ["On Leave", "Busy", "Not Available"].includes(availability)
) {

const requests = await Request.find({
  assignedTo: user._id,
  status: {
    $in: ["Open", "In Progress"]
  }
});


const availableStaff = await User.aggregate([

  {

    $match: {

      role: "Staff",

      availability: "Available",

      _id: { $ne: user._id },

    },

  },

  {

    $lookup: {

      from: "requests",

      localField: "_id",

      foreignField: "assignedTo",

      as: "assignedRequests",

    },

  },

  {

    $addFields: {

      workload: {

        $size: {

          $filter: {

            input: "$assignedRequests",

            as: "r",

            cond: {

              $eq: [

                "$$r.status",

                "Open",

              ],

            },

          },

        },

      },

    },

  },

  {

    $sort: {

      workload: 1,

    },

  },

]);
const replacementStaff = availableStaff[0];
if (!replacementStaff) {

  for (const request of requests) {

  

    request.status = "Waiting for Assignment";

    request.slaStatus = "Within";
    request.reassigned = true;
request.previousStaff = user._id;
request.reassignedAt = new Date();

    await request.save();

  }

  const admins = await User.find({
    role: "Admin",
  });

  for (const admin of admins) {

    await Notification.create({

      user: admin._id,

      title: "Waiting Assignment",

      message: `${requests.length} request(s) are waiting for manual assignment because no staff are available.`,

      type: "created",

    });

  }

}
if (replacementStaff) {

  for (const request of requests) {

    // Find SLA Rule

    const sla = await SlaRule.findOne({
      category: request.category,
      priority: request.priority,
    });

    let newDeadline = request.deadline;

    if (sla) {

     newDeadline = new Date(
  Date.now() + sla.allowedTime * 60 * 60 * 1000
);

    }

    request.assignedTo = replacementStaff._id;
    request.status = "Open";

    request.deadline = newDeadline;

    request.reassigned = true;

    request.previousStaff = user._id;

    request.reassignedAt = new Date();

    request.slaStatus = "Within";

    await request.save();
    await Activity.create({

  request: request._id,

  action: "Auto Reassigned",

  performedBy: user._id,

  details: `Automatically reassigned from ${user.name} to ${replacementStaff.name} because the staff member went on leave.`,

});
await Notification.create({

  user: replacementStaff._id,

  title: "Request Reassigned",

  message: `${request.reqId} has been automatically assigned to you.`,

  request: request._id,

  type: "reassigned",

});
await Notification.create({

  user: user._id,

  title: "Requests Transferred",

  message: `${request.reqId} has been transferred because you are On Leave.`,

  request: request._id,

  type: "reassigned",

});
await Notification.create({

  user: request.user,

  title: "Request Reassigned",

  message: `Your request ${request.reqId} has been reassigned to another staff member.`,

  request: request._id,

  type: "reassigned",

});
const admins = await User.find({
  role: "Admin",
});

for (const admin of admins) {

  await Notification.create({

    user: admin._id,

    title: "Auto Reassignment",

    message: `${request.reqId} was automatically reassigned because ${user.name} is On Leave.`,

    request: request._id,

    type: "reassigned",

  });

}

  }

}
}
    await user.save();
    console.log("User availability after save:", user.availability);

res.json({
  message: "Profile updated",
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    mobile: user.mobile || "",
    availability: user.availability,
  }
});
  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
