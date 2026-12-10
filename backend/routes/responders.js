
const express = require("express");
const User = require("../models/user");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Get all pending responder registrations
router.get(
  "/pending",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const responders = await User.find({
        role: "responder",
        isApproved: false,
      }).select("-password");

      res.status(200).json({
        success: true,
        count: responders.length,
        responders,
      });
    } catch (error) {
      console.error("Fetch responders error:", error.message);

      res.status(500).json({
        success: false,
        message: "Could not fetch pending responders.",
      });
    }
  }
);

// Approve a responder
router.patch(
  "/:id/approve",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const responder = await User.findOneAndUpdate(
        {
          _id: req.params.id,
          role: "responder",
        },
        {
          isApproved: true,
        },
        {
          new: true,
          runValidators: true,
        }
      ).select("-password");

      if (!responder) {
        return res.status(404).json({
          success: false,
          message: "Responder not found.",
        });
      }

      res.status(200).json({
        success: true,
        message: "Responder approved successfully!",
        responder,
      });
    } catch (error) {
      console.error("Approve responder error:", error.message);

      res.status(500).json({
        success: false,
        message: "Could not approve responder.",
      });
    }
  }
);
// Get all approved responders
router.get(
  "/approved",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const responders = await User.find({
        role: "responder",
        isApproved: true,
      }).select("-password");

      res.status(200).json({
        success: true,
        count: responders.length,
        responders,
      });
    } catch (error) {
      console.error("Fetch approved responders error:", error.message);

      res.status(500).json({
        success: false,
        message: "Could not fetch approved responders.",
      });
    }
  }
);
module.exports = router;
