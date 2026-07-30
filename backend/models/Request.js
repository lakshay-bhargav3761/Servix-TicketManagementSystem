const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
{
  reqId: { type: String, required: true },

  title: { type: String, required: true },

  category: { type: String, required: true },

  priority: { type: String, required: true },

  description: { type: String, required: true },

status: {
  type: String,
  enum: [
    "Open",
    "In Progress",
    "Resolved",
    "Waiting for Assignment",
    "Cancelled",
  ],
  default: "Open",
},
  slaStatus: {
    type: String,
    default: "Within",
  },

  deadline: {
    type: Date,
    required: true,
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
userUnread: {
  type: Boolean,
  default: false,
},

staffUnread: {
  type: Boolean,
  default: false,
},
messageCount: {
    type: Number,
    default: 0,
},
  reassigned: {
  type: Boolean,
  default: false,
},

previousStaff: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
},

reassignedAt: {
  type: Date,
},
previousAssignee: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},

isReassigned: {
  type: Boolean,
  default: false,
},

reassignedAt: {
  type: Date,
  default: null,
},
  // ---------- NEW ----------
  isReassigned: {
    type: Boolean,
    default: false,
  },

  reassignedAt: {
    type: Date,
    default: null,
  },

  previousAssignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  // -------------------------

  attachments: [
    {
      type: String,
    },
  ],

  resolutionNotes: String,

},
{ timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);