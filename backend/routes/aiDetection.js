
const express = require("express");
const multer = require("multer");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

router.post("/detect", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a road image",
      });
    }

    const apiKey = process.env.ROBOFLOW_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Roboflow API key is not configured",
      });
    }

    const imageBase64 = req.file.buffer.toString("base64");

    const response = await fetch(
      "https://serverless.roboflow.com/pathole-aoua7/1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: imageBase64,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: "Roboflow detection failed",
        error: result,
      });
    }

    return res.json({
      success: true,
      message: "Road image analyzed successfully",
      predictions: result.predictions || [],
      image: result.image || null,
    });
  } catch (error) {
    console.error("AI detection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI detection failed",
    });
  }
});

module.exports = router;
