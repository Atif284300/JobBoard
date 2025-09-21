const Application = require("../models/Application");
const Job = require("../models/Job");

const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { coverLetter } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id,
    });

    if (existingApplication) {
      return res
        .status(400)
        .json({ message: "You have already applied to this job" });
    }

    // Check if resume file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: "Resume file is required" });
    }

    const application = new Application({
      job: jobId,
      applicant: req.user._id,
      resumeFile: req.file.path,
      coverLetter,
    });

    await application.save();
    await application.populate([
      { path: "job", select: "title company" },
      { path: "applicant", select: "name email" },
    ]);

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Apply to job error:", error);
    res
      .status(500)
      .json({ message: "Server error while submitting application" });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate("job", "title company type location")
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("Get applications error:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching applications" });
  }
};

const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if job exists and user owns it or is admin
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (
      job.postedBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to view applications for this job" });
    }

    const applications = await Application.find({ job: jobId })
      .populate("applicant", "name email")
      .populate("job", "title company")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("Get job applications error:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching job applications" });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const application = await Application.findById(applicationId).populate(
      "job"
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if user owns the job or is admin
    if (
      application.job.postedBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this application" });
    }

    application.status = status;
    await application.save();

    await application.populate([
      { path: "job", select: "title company" },
      { path: "applicant", select: "name email" },
    ]);

    res.json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);
    res
      .status(500)
      .json({ message: "Server error while updating application status" });
  }
};

const getAllApplications = async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admin rights required." });
    }

    const applications = await Application.find({})
      .populate("job", "title company type location")
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("Get all applications error:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching all applications" });
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  getAllApplications,
};
