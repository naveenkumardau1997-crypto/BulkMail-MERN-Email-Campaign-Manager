const express = require("express");
const router = express.Router();

const {
  addTemplate,
  getTemplates,
  updateTemplate,
  deleteTemplate,
} = require("../controllers/templateController");

// CREATE TEMPLATE
router.post("/", addTemplate);

// GET ALL TEMPLATES
router.get("/", getTemplates);

// UPDATE TEMPLATE
router.put("/:id", updateTemplate);

// DELETE TEMPLATE
router.delete("/:id", deleteTemplate);

module.exports = router;