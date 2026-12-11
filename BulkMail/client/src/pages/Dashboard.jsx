import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Send,
  CheckCircle,
  AlertCircle,
  Users,
  RefreshCw,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalCampaigns: 0,
    totalSent: 0,
    totalFailed: 0,
    totalRecipients: 0,
    deliveryRate: 0,
  });

  const [recentCampaigns, setRecentCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://bulkmail-mern-email-campaign-manager.onrender.com/api/emails/dashboard"
      );

      setStats(response.data.stats);
      setRecentCampaigns(response.data.recentCampaigns || []);
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Campaigns",
      value: stats.totalCampaigns,
      icon: Send,
    },
    {
      title: "Total Emails Sent",
      value: stats.totalSent,
      icon: Send,
    },
    {
      title: "Failed Emails",
      value: stats.totalFailed,
      icon: AlertCircle,
    },
    {
      title: "Total Recipients",
      value: stats.totalRecipients,
      icon: Users,
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, Admin! 👋</h1>
        <p>Here's what's happening with your email campaigns.</p>

        <div className="dashboard-actions">
          <button
            className="primary-btn"
            onClick={() => navigate("/send-mail")}
          >
            <Send size={17} />
            Create Campaign
          </button>

          <button
            className="refresh-dashboard"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      {loading ? (
        <p className="dashboard-loading">Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div className="stat-card" key={card.title}>
                  <Icon size={25} />

                  <h3>{card.title}</h3>

                  <h2>{card.value.toLocaleString("en-IN")}</h2>
                </div>
              );
            })}
          </div>

          <div className="dashboard-card delivery-card">
            <h3>Email Delivery Rate</h3>
            <h2>{stats.deliveryRate}%</h2>
            <div className="delivery-progress">
              <div
                className="delivery-progress-fill"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, Number(stats.deliveryRate))
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="recent-activity">
            <div className="activity-header">
              <div>
                <h2>Recent Email Activity</h2>
                <p>Track your latest email campaigns.</p>
              </div>

              <button onClick={() => navigate("/history")}>
                View All
              </button>
            </div>

            {recentCampaigns.length === 0 ? (
              <p className="dashboard-loading">
                No campaigns available yet.
              </p>
            ) : (
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Email Subject</th>
                      <th>Recipients</th>
                      <th>Sent</th>
                      <th>Failed</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentCampaigns.map((campaign) => (
                      <tr key={campaign._id}>
                        <td>{campaign.subject}</td>

                        <td>{campaign.recipients?.length || 0}</td>

                        <td>{campaign.sentCount}</td>

                        <td>{campaign.failedCount}</td>

                        <td>
                          {new Date(
                            campaign.createdAt
                          ).toLocaleDateString()}
                        </td>

                        <td>{campaign.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;