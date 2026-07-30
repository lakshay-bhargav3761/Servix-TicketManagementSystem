const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },
    user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},
type: {
  type: String,
  enum: [
    "created",
    "assigned",
    "resolved",
    "overdue",
    "reassigned",
    "sla",
  ],
},

    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request",
    },

    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);