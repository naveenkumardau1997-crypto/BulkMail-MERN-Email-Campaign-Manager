const express = require("express");
const router = express.Router();

const {
  addRecipient,
  getRecipients,
  updateRecipient,
  deleteRecipient,
  searchRecipients,
} = require("../controllers/recipientController");

router.post("/", addRecipient);

router.get("/", getRecipients);

router.get("/search", searchRecipients);

router.put("/:id", updateRecipient);

router.delete("/:id", deleteRecipient);

module.exports = router;