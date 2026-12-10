
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "admin", "responder"],
      default: "user",
    },

    isApproved: {
      type: Boolean,
      default: function () {
        return this.role !== "responder";
      },
    },

    responderType: {
      type: String,
      enum: [
        "Traffic Police",
        "Ambulance Team",
        "Road Maintenance",
        "Emergency Team",
        "",
      ],
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
