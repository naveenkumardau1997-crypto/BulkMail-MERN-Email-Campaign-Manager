import { useEffect, useState } from "react";
import axios from "axios";

const RECIPIENT_API = "https://bulkmail-mern-email-campaign-manager.onrender.com/api/recipients";
const TEMPLATE_API = "https://bulkmail-mern-email-campaign-manager.onrender.com/api/templates";
const EMAIL_API = "https://bulkmail-mern-email-campaign-manager.onrender.com/api/emails/send";

function SendMail() {
  // Recipients
  const [recipients, setRecipients] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [manualEmails, setManualEmails] = useState("");
  const [loadingRecipients, setLoadingRecipients] = useState(false);

  // Email details
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  // Templates
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [fetchingTemplates, setFetchingTemplates] = useState(false);

  // Attachments
  const [attachments, setAttachments] = useState([]);

  // Sending
  const [sending, setSending] = useState(false);

  // Fetch saved recipients
  const fetchRecipients = async () => {
    try {
      setLoadingRecipients(true);

      const response = await axios.get(RECIPIENT_API);

      const data = response.data.recipients || [];

      setRecipients(
        data.filter((recipient) => recipient.status === "Active")
      );
    } catch (error) {
      console.error("Error fetching recipients:", error);
      alert("Unable to load recipients.");
    } finally {
      setLoadingRecipients(false);
    }
  };

  // Fetch saved templates
  const fetchTemplates = async () => {
    try {
      setFetchingTemplates(true);

      const response = await axios.get(TEMPLATE_API);

      setTemplates(response.data.templates || []);
    } catch (error) {
      console.error("Error fetching templates:", error);
    } finally {
      setFetchingTemplates(false);
    }
  };

  useEffect(() => {
    fetchRecipients();
    fetchTemplates();
  }, []);

  // Select or deselect individual recipient
  const handleRecipientChange = (email) => {
    setSelectedRecipients((previous) =>
      previous.includes(email)
        ? previous.filter((item) => item !== email)
        : [...previous, email]
    );
  };

  // Select or deselect all recipients
  const handleSelectAll = () => {
    if (selectedRecipients.length === recipients.length) {
      setSelectedRecipients([]);
    } else {
      setSelectedRecipients(recipients.map((recipient) => recipient.email));
    }
  };

  // Select email template
  const handleTemplateChange = (e) => {
    const templateId = e.target.value;

    setSelectedTemplate(templateId);

    if (!templateId) {
      return;
    }

    const template = templates.find(
      (item) => item._id === templateId
    );

    if (template) {
      setSubject(template.subject);
      setBody(template.body);
    }
  };

  // Add attachments
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const allowedExtensions = [
      ".pdf",
      ".jpg",
      ".jpeg",
      ".png",
      ".doc",
      ".docx",
      ".xls",
      ".xlsx",
    ];

    const validFiles = [];

    selectedFiles.forEach((file) => {
      const extension = file.name
        .substring(file.name.lastIndexOf("."))
        .toLowerCase();

      if (!allowedExtensions.includes(extension)) {
        alert(`${file.name} is not an allowed file type.`);
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} exceeds the 10 MB file limit.`);
        return;
      }

      validFiles.push(file);
    });

    setAttachments((previous) => {
      const combined = [...previous, ...validFiles];

      if (combined.length > 5) {
        alert("You can attach a maximum of 5 files.");
        return previous;
      }

      return combined;
    });

    // Allow selecting the same file again
    e.target.value = "";
  };

  // Remove attachment
  const removeAttachment = (index) => {
    setAttachments((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Format file size
  const formatFileSize = (bytes) => {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Send bulk email
  const handleSendEmail = async (e) => {
    e.preventDefault();

    if (!subject.trim()) {
      alert("Please enter an email subject.");
      return;
    }

    if (!body.trim()) {
      alert("Please enter an email message.");
      return;
    }

    // Convert manual email input into an array
    const enteredEmails = manualEmails
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    // Combine saved recipients and manual emails
    const allRecipients = [
      ...selectedRecipients,
      ...enteredEmails,
    ];

    // Remove duplicate email addresses
    const uniqueRecipients = [...new Set(allRecipients)];

    if (uniqueRecipients.length === 0) {
      alert("Please select at least one recipient.");
      return;
    }

    // Validate email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const invalidEmails = uniqueRecipients.filter(
      (email) => !emailRegex.test(email)
    );

    if (invalidEmails.length > 0) {
      alert(`Invalid email addresses:\n${invalidEmails.join("\n")}`);
      return;
    }

    try {
      setSending(true);

      const formData = new FormData();

      formData.append("subject", subject);
      formData.append("body", body);
      formData.append(
        "recipients",
        JSON.stringify(uniqueRecipients)
      );

      attachments.forEach((file) => {
        formData.append("attachments", file);
      });

      const response = await axios.post(
        EMAIL_API,
        formData,
        {
          timeout: 60000,
        }
      );

      const result = response.data;

      alert(
        `Email campaign completed!\n\n` +
        `Recipients: ${uniqueRecipients.length}\n` +
        `Successfully sent: ${result.sentCount}\n` +
        `Failed: ${result.failedCount}\n` +
        `Attachments: ${attachments.length}`
      );

      // Clear form after successful request
      setSubject("");
      setBody("");
      setSelectedRecipients([]);
      setManualEmails("");
      setSelectedTemplate("");
      setAttachments([]);

    } catch (error) {
      console.error("Email sending error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to send emails. Please check your backend server."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="send-mail-page">

      <div className="page-header">
        <h1>Send Email</h1>
        <p>Create and send email campaigns to your recipients.</p>
      </div>

      <form onSubmit={handleSendEmail}>

        {/* EMAIL TEMPLATE SECTION */}

        <div className="form-group">
          <label>Select Email Template</label>

          <select
            value={selectedTemplate}
            onChange={handleTemplateChange}
            disabled={fetchingTemplates}
          >
            <option value="">
              {fetchingTemplates
                ? "Loading templates..."
                : "Choose a saved template"}
            </option>

            {templates.map((template) => (
              <option key={template._id} value={template._id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>

        {/* RECIPIENT SECTION */}

        <div className="form-group">
          <label>Select Saved Recipients</label>

          <div className="recipient-header">

            <span>
              Selected: {selectedRecipients.length}
            </span>

            <button
              type="button"
              onClick={handleSelectAll}
              disabled={recipients.length === 0}
            >
              {selectedRecipients.length === recipients.length &&
              recipients.length > 0
                ? "Deselect All"
                : "Select All"}
            </button>

            <button
              type="button"
              onClick={fetchRecipients}
            >
              Refresh
            </button>

          </div>

          <div className="recipient-list">

            {loadingRecipients ? (
              <p>Loading recipients...</p>
            ) : recipients.length === 0 ? (
              <p>No active recipients found.</p>
            ) : (
              recipients.map((recipient) => (
                <label
                  key={recipient._id}
                  className="recipient-item"
                >
                  <input
                    type="checkbox"
                    checked={selectedRecipients.includes(
                      recipient.email
                    )}
                    onChange={() =>
                      handleRecipientChange(recipient.email)
                    }
                  />

                  <span>
                    {recipient.name} - {recipient.email}
                  </span>
                </label>
              ))
            )}

          </div>
        </div>

        {/* MANUAL EMAIL SECTION */}

        <div className="form-group">
          <label>Additional Email Addresses</label>

          <textarea
            rows="3"
            placeholder="Enter email addresses separated by commas"
            value={manualEmails}
            onChange={(e) => setManualEmails(e.target.value)}
          />

          <small>
            Example: example@gmail.com, user@yahoo.com
          </small>
        </div>

        {/* SUBJECT SECTION */}

        <div className="form-group">
          <label>Email Subject</label>

          <input
            type="text"
            placeholder="Enter email subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        {/* MESSAGE SECTION */}

        <div className="form-group">
          <label>Email Message</label>

          <textarea
            rows="8"
            placeholder="Write your email message here..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        {/* ATTACHMENT SECTION */}

        <div className="form-group">
          <label>Attachments</label>

          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
            onChange={handleFileChange}
          />

          <small>
            Supported: PDF, JPG, PNG, DOC, DOCX, XLS and XLSX.
            Maximum 10 MB per file. Up to 5 files.
          </small>

          {attachments.length > 0 && (
            <div className="attachment-list">

              <h4>Selected Attachments</h4>

              {attachments.map((file, index) => (
                <div
                  className="attachment-item"
                  key={`${file.name}-${index}`}
                >
                  <span>
                    {file.name} ({formatFileSize(file.size)})
                  </span>

                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}

            </div>
          )}
        </div>

        {/* SEND BUTTON */}

        <button
          type="submit"
          className="send-button"
          disabled={sending}
        >
          {sending ? "Sending Emails..." : "Send Bulk Email"}
        </button>

      </form>
    </div>
  );
}

export default SendMail;