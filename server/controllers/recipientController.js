const Recipient = require("../models/Recipient");

// ADD RECIPIENT
const addRecipient = async (req, res) => {
  try {
    const { name, email, company } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const existingRecipient = await Recipient.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingRecipient) {
      return res.status(409).json({
        success: false,
        message: "This email already exists",
      });
    }

    const recipient = await Recipient.create({
      name,
      email,
      company,
    });

    res.status(201).json({
      success: true,
      message: "Recipient added successfully",
      recipient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL RECIPIENTS
const getRecipients = async (req, res) => {
  try {
    const recipients = await Recipient.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      recipients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE RECIPIENT
const updateRecipient = async (req, res) => {
  try {
    const { name, email, company, status } = req.body;

    const recipient = await Recipient.findByIdAndUpdate(
      req.params.id,
      { name, email, company, status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "Recipient not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Recipient updated successfully",
      recipient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE RECIPIENT
const deleteRecipient = async (req, res) => {
  try {
    const recipient = await Recipient.findByIdAndDelete(req.params.id);

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "Recipient not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Recipient deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SEARCH RECIPIENTS
const searchRecipients = async (req, res) => {
  try {
    const { q } = req.query;

    const recipients = await Recipient.find({
      $or: [
        { name: { $regex: q || "", $options: "i" } },
        { email: { $regex: q || "", $options: "i" } },
        { company: { $regex: q || "", $options: "i" } },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      recipients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addRecipient,
  getRecipients,
  updateRecipient,
  deleteRecipient,
  searchRecipients,
};