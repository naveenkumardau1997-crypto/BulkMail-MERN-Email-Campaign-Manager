import { useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw, Mail, CheckCircle, XCircle, Clock } from "lucide-react";

function EmailHistory() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmailHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://bulkmail-mern-email-campaign-manager.onrender.com/api/emails/history"
      );

      setEmails(response.data.emails || []);
    } catch (err) {
      console.error("History Error:", err);
      setError(
        err.response?.data?.message || err.message || "Unable to load email history"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmailHistory();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case "Sent":
        return <CheckCircle size={16} />;
      case "Failed":
        return <XCircle size={16} />;
      case "Pending":
        return <Clock size={16} />;
      default:
        return <Mail size={16} />;
    }
  };

  return (
    <div className="history-page">
      <div className="history-header">
        <div>
          <h1>Email Campaign History</h1>
          <p>View and manage your previous email campaigns.</p>
        </div>

        <button className="primary-btn" onClick={fetchEmailHistory}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="history-card">
        {loading ? (
          <p className="history-message">Loading email history...</p>
        ) : error ? (
          <p className="history-error">{error}</p>
        ) : emails.length === 0 ? (
          <div className="history-empty">
            <Mail size={45} />
            <h3>No campaigns found</h3>
            <p>Your sent email campaigns will appear here.</p>
          </div>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Recipients</th>
                  <th>Sent</th>
                  <th>Failed</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {emails.map((email) => (
                  <tr key={email._id}>
                    <td>{email.subject}</td>

                    <td>{email.recipients?.length || 0}</td>

                    <td>{email.sentCount}</td>

                    <td>{email.failedCount}</td>

                    <td>
                      <span className={`history-status ${email.status?.toLowerCase()}`}>
                        {getStatusIcon(email.status)}
                        {email.status}
                      </span>
                    </td>

                    <td>
                      {new Date(email.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmailHistory;