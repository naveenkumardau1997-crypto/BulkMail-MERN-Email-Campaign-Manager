const Template = require("../models/Template");

// ADD TEMPLATE
const addTemplate = async (req, res) => {
  try {
    const { name, subject, body } = req.body;

    if (!name || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const template = await Template.create({
      name,
      subject,
      body,
    });

    res.status(201).json({
      success: true,
      message: "Template created successfully",
      template,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TEMPLATES
const getTemplates = async (req, res) => {
  try {
    const templates = await Template.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      templates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TEMPLATE
const updateTemplate = async (req, res) => {
  try {
    const { name, subject, body } = req.body;

    const template = await Template.findByIdAndUpdate(
      req.params.id,
      { name, subject, body },
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Template updated successfully",
      template,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE TEMPLATE
const deleteTemplate = async (req, res) => {
  try {
    const template = await Template.findByIdAndDelete(
      req.params.id
    );

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Template deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addTemplate,
  getTemplates,
  updateTemplate,
  deleteTemplate,
};