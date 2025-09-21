const express = require("express");
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  getAllApplications,
} = require("../controllers/applicationController");
const { auth, adminAuth } = require("../middleware/auth");
const upload = require("../config/multer");

const router = express.Router();

// Protected routes
router.post("/:jobId", auth, upload.single("resume"), applyToJob);
router.get("/my-applications", auth, getMyApplications);
router.get("/job/:jobId", auth, getJobApplications);
router.put("/:applicationId/status", auth, updateApplicationStatus);

// Admin routes
router.get("/all", adminAuth, getAllApplications);

module.exports = router;
