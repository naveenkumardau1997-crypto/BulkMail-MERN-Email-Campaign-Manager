import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  X,
  RefreshCw,
} from "lucide-react";

const API_URL = "https://bulkmail-mern-email-campaign-manager.onrender.com/api/templates";

function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    body: "",
  });

  // GET ALL TEMPLATES
  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setTemplates(response.data.templates || []);
      setError("");
    } catch (err) {
      setError("Unable to load templates. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // OPEN ADD MODAL
  const handleAdd = () => {
    setEditingId(null);

    setFormData({
      name: "",
      subject: "",
      body: "",
    });

    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (template) => {
    setEditingId(template._id);

    setFormData({
      name: template.name,
      subject: template.subject,
      body: template.body,
    });

    setShowModal(true);
  };

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // SAVE TEMPLATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.subject.trim() ||
      !formData.body.trim()
    ) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
        alert("Template updated successfully!");
      } else {
        await axios.post(API_URL, formData);
        alert("Template created successfully!");
      }

      setShowModal(false);

      setFormData({
        name: "",
        subject: "",
        body: "",
      });

      setEditingId(null);

      fetchTemplates();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    }
  };

  // DELETE TEMPLATE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this template?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      alert("Template deleted successfully!");
      fetchTemplates();
    } catch (err) {
      alert("Unable to delete template.");
    }
  };

  return (
    <div className="templates-page">
      <div className="templates-header">
        <div>
          <h1>Email Templates</h1>
          <p>Create and manage reusable email templates.</p>
        </div>

        <button className="templates-add-btn" onClick={handleAdd}>
          <Plus size={18} />
          Add Template
        </button>
      </div>

      <div className="templates-stats">
        <div className="templates-stat-card">
          <FileText size={30} />
          <div>
            <h2>{templates.length}</h2>
            <p>Total Templates</p>
          </div>
        </div>
      </div>

      <div className="templates-content">
        <div className="templates-toolbar">
          <h2>Saved Templates</h2>

          <button
            className="templates-refresh-btn"
            onClick={fetchTemplates}
            title="Refresh templates"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <p className="templates-message">Loading templates...</p>
        ) : error ? (
          <p className="templates-error">{error}</p>
        ) : templates.length === 0 ? (
          <div className="templates-empty">
            <FileText size={45} />
            <h3>No templates found</h3>
            <p>Create your first email template to get started.</p>

            <button
              className="templates-add-btn"
              onClick={handleAdd}
            >
              <Plus size={18} />
              Create Template
            </button>
          </div>
        ) : (
          <div className="templates-grid">
            {templates.map((template) => (
              <div className="template-card" key={template._id}>
                <div className="template-card-header">
                  <div className="template-icon">
                    <FileText size={22} />
                  </div>

                  <div className="template-actions">
                    <button
                      className="template-edit-btn"
                      onClick={() => handleEdit(template)}
                      title="Edit template"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="template-delete-btn"
                      onClick={() => handleDelete(template._id)}
                      title="Delete template"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3>{template.name}</h3>

                <p className="template-subject">
                  Subject: {template.subject}
                </p>

                <p className="template-body">
                  {template.body}
                </p>

                <small>
                  Created:{" "}
                  {new Date(template.createdAt).toLocaleDateString()}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="templates-modal-overlay">
          <div className="templates-modal">
            <div className="templates-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Template" : "Create Template"}
                </h2>

                <p>Enter your email template details.</p>
              </div>

              <button
                className="templates-close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Template Name</label>

              <input
                type="text"
                name="name"
                placeholder="Example: Welcome Email"
                value={formData.name}
                onChange={handleChange}
              />

              <label>Email Subject</label>

              <input
                type="text"
                name="subject"
                placeholder="Enter email subject"
                value={formData.subject}
                onChange={handleChange}
              />

              <label>Email Message</label>

              <textarea
                name="body"
                rows="7"
                placeholder="Write your email message..."
                value={formData.body}
                onChange={handleChange}
              />

              <div className="templates-modal-actions">
                <button
                  type="button"
                  className="templates-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="templates-save-btn"
                >
                  {editingId ? "Update Template" : "Save Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Templates;