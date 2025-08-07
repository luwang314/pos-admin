const Feedback = require("../../../models/users/businessOwner/feedbackModel");

// Create a new feedback - now only for authenticated business owners
const createFeedback = async (req, res) => {
  try {
    const { name, business, message } = req.body;

    // Validate required fields
    if (!name || !business || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, business, and message",
      });
    }

    // Check if message exceeds 150 words
    const wordCount = message.trim().split(/\s+/).length;
    if (wordCount > 150) {
      return res.status(400).json({
        success: false,
        message: "Message exceeds 150 words limit",
      });
    }

    // Create feedback in database with the authenticated business owner's ID
    // Since we're using verifyUser middleware, req.user is guaranteed to exist
    const feedback = await Feedback.create({
      name,
      business,
      message,
      businessOwnerId: req.user?.id || null, // This will always be set because of the middleware
    });

    res.status(201).json({
      success: true,
      data: feedback,
      message: "Feedback submitted successfully",
    });
  } catch (error) {
    console.error("Error creating feedback:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit feedback",
      error: error.message,
    });
  }
};

const getAllFeedbacks = async (req, res) => {
  try {
    // Check if user is not a superAdmin
    if (req.user.role !== "superAdmin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only superAdmins can view feedbacks",
      });
    }

    // Only superAdmin can proceed
    const feedbacks = await Feedback.findAll({
      order: [["createdAt", "DESC"]], // Latest first
    });

    res.status(200).json({
      success: true,
      data: feedbacks,
    });
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch feedbacks",
      error: error.message,
    });
  }
};

const deleteFeedback = async (req, res) => {
  try {
    // Only superAdmin can proceed
    if (req.user.role !== "superAdmin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only superAdmins can delete feedbacks",
      });
    }

    const feedback = await Feedback.findByPk(req.params.id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
    }

    await feedback.destroy();
    res.status(200).json({
      success: true,
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting feedback:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete feedback",
      error: error.message,
    });
  }
};

const getFeedbackCount = async (req, res) => {
  try {
    const count = await Feedback.count();
    res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    console.error("Error fetching feedback count:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch feedback count",
      error: error.message,
    });
  }
};

module.exports = {
  createFeedback,
  deleteFeedback,
  getAllFeedbacks,
  getFeedbackCount,
};
