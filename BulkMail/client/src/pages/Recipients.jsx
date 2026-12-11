import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  RefreshCw,
} from "lucide-react";

const API_URL = "https://bulkmail-mern-email-campaign-manager.onrender.com/api/recipients";

function Recipients() {
  const [recipients, setRecipients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    status: "Active",
  });

  // FETCH RECIPIENTS
  const fetchRecipients = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);

      setRecipients(response.data.recipients || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load recipients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipients();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      name: "",
      email: "",
      company: "",
      status: "Active",
    });
    setShowForm(true);
    setMessage("");
  };

  // OPEN EDIT FORM
  const openEditForm = (recipient) => {
    setEditingId(recipient._id);

    setFormData({
      name: recipient.name,
      email: recipient.email,
      company: recipient.company || "",
      status: recipient.status,
    });

    setShowForm(true);
    setMessage("");
  };

  // ADD OR UPDATE RECIPIENT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
        setMessage("Recipient updated successfully!");
      } else {
        await axios.post(API_URL, formData);
        setMessage("Recipient added successfully!");
      }

      setShowForm(false);

      setFormData({
        name: "",
        email: "",
        company: "",
        status: "Active",
      });

      setEditingId(null);

      await fetchRecipients();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong."
      );
    }
  };

  // DELETE RECIPIENT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this recipient?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`);

      setMessage("Recipient deleted successfully!");

      await fetchRecipients();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete recipient."
      );
    }
  };

  // SEARCH
  const filteredRecipients = recipients.filter((recipient) => {
    const searchText = search.toLowerCase();

    return (
      recipient.name.toLowerCase().includes(searchText) ||
      recipient.email.toLowerCase().includes(searchText) ||
      (recipient.company || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="recipients-page">
      <div className="recipients-header">
        <div>
          <h1>Recipients</h1>
          <p>Manage your email campaign contacts.</p>
        </div>

        <button className="add-recipient-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Recipient
        </button>
      </div>

      {message && (
        <div className="recipient-message">
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="recipient-stats">
        <div className="recipient-stat-card">
          <Users size={25} />
          <div>
            <h2>{recipients.length}</h2>
            <p>Total Recipients</p>
          </div>
        </div>

        <div className="recipient-stat-card">
          <Users size={25} />
          <div>
            <h2>
              {recipients.filter((r) => r.status === "Active").length}
            </h2>
            <p>Active Recipients</p>
          </div>
        </div>
      </div>

      <div className="recipients-card">
        <div className="recipients-toolbar">
          <div className="recipient-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            className="refresh-recipient-btn"
            onClick={fetchRecipients}
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="recipient-empty">Loading recipients...</p>
        ) : filteredRecipients.length === 0 ? (
          <p className="recipient-empty">
            No recipients found. Add your first recipient!
          </p>
        ) : (
          <div className="recipient-table-wrapper">
            <table className="recipient-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecipients.map((recipient) => (
                  <tr key={recipient._id}>
                    <td>{recipient.name}</td>
                    <td>{recipient.email}</td>
                    <td>{recipient.company || "-"}</td>

                    <td>
                      <span
                        className={`recipient-status ${
                          recipient.status === "Active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {recipient.status}
                      </span>
                    </td>

                    <td>
                      <div className="recipient-actions">
                        <button
                          className="edit-recipient-btn"
                          onClick={() => openEditForm(recipient)}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-recipient-btn"
                          onClick={() => handleDelete(recipient._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="recipient-modal-overlay">
          <div className="recipient-modal">
            <div className="recipient-modal-header">
              <h2>
                {editingId ? "Edit Recipient" : "Add New Recipient"}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  name="company"
                  placeholder="Enter company name"
                  value={formData.company}
                  onChange={handleChange}
                />
              </div>

              {editingId && (
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}

              <div className="recipient-form-actions">
                <button
                  type="button"
                  className="cancel-recipient-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-recipient-btn">
                  {editingId ? "Update Recipient" : "Save Recipient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recipients;