const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,

    email: {
      type: String,
      unique: true,
    },
    
    password: String,

    role: {
      type: String,
      default: "User",
    },

    mobile: {
      type: String,
      default: "",
    },
availability: {
    type: String,
    enum: [
      "Available",
      "Busy",
      "Not Available",
    ],
    default: "Available",
},
    // ===== FOR FORGOT PASSWORD =====

    resetOTP: {
      type: String,
      default: "",
    },

    resetOTPExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
  
);

module.exports = mongoose.model("User", userSchema);