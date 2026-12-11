const Email = require("../models/Email");
const transporter = require("../config/mailer");
const fs = require("fs");

// SEND BULK EMAIL WITH ATTACHMENTS
const sendBulkEmail = async (req, res) => {
  try {
    const { subject, body } = req.body;

    let { recipients } = req.body;

    // Convert recipients JSON string into array
    if (typeof recipients === "string") {
      try {
        recipients = JSON.parse(recipients);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid recipients format",
        });
      }
    }

    const files = req.files || [];

    if (
      !subject ||
      !body ||
      !Array.isArray(recipients) ||
      recipients.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Subject, message and recipients are required",
      });
    }

    // Prepare attachments for Nodemailer
    const attachments = files.map((file) => ({
      filename: file.originalname,
      path: file.path,
    }));

    // Create email campaign record
    const emailRecord = await Email.create({
      subject,
      body,
      recipients,
      status: "Pending",
    });

    let sentCount = 0;
    let failedCount = 0;

    // Send email individually to each recipient
    for (const recipient of recipients) {
      try {
        await transporter.sendMail({
          from: `"BulkMail" <${process.env.SMTP_USER}>`,
          to: recipient,
          subject,
          text: body,
          attachments,
        });

        sentCount++;

      } catch (error) {
        console.error(
          `Failed to send to ${recipient}:`,
          error.message
        );

        failedCount++;
      }
    }

    // Update campaign status
    emailRecord.sentCount = sentCount;
    emailRecord.failedCount = failedCount;

    if (sentCount === recipients.length) {
      emailRecord.status = "Sent";
    } else if (sentCount > 0) {
      emailRecord.status = "Partial";
    } else {
      emailRecord.status = "Failed";
    }

    await emailRecord.save();

    res.status(200).json({
      success: true,
      message: "Email campaign processing completed",
      sentCount,
      failedCount,
      attachmentCount: files.length,
    });

  } catch (error) {
    console.error("EMAIL ERROR DETAILS:", error);
    console.error("ERROR MESSAGE:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    // Delete temporary uploaded files after sending
    const files = req.files || [];

    for (const file of files) {
      if (file.path) {
        try {
          await fs.promises.unlink(file.path);
        } catch (error) {
          console.error(
            "Temporary file cleanup failed:",
            error.message
          );
        }
      }
    }
  }
};

// GET EMAIL HISTORY
const getEmailHistory = async (req, res) => {
  try {
    const emails = await Email.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      emails,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const emails = await Email.find();

    const totalCampaigns = emails.length;

    const totalSent = emails.reduce(
      (total, email) => total + email.sentCount,
      0
    );

    const totalFailed = emails.reduce(
      (total, email) => total + email.failedCount,
      0
    );

    const totalRecipients = emails.reduce(
      (total, email) => total + email.recipients.length,
      0
    );

    const deliveryRate =
      totalSent + totalFailed > 0
        ? (
            (totalSent / (totalSent + totalFailed)) *
            100
          ).toFixed(1)
        : 0;

    const recentCampaigns = await Email.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalCampaigns,
        totalSent,
        totalFailed,
        totalRecipients,
        deliveryRate,
      },
      recentCampaigns,
    });

  } catch (error) {
    console.error("Dashboard Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  sendBulkEmail,
  getEmailHistory,
  getDashboardStats,
};