const mongoose = require("mongoose");

const escalationSchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request",
      required: true,
    },
dismissed: {
  type: Boolean,
  default: false,
},
    level: {
      type: Number,
      default: 1,
    },

    message: {
      type: String,
      required: true,
    },

    resolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "Escalation",
  escalationSchema
);