import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Send,
  History,
  Users,
  Settings,
  Mail,
  FileText,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Mail />
        <span>BulkMail</span>
      </div>

      <p className="sidebar-section-title">MAIN MENU</p>

      <nav className="sidebar-menu">
        <NavLink to="/dashboard">
          <LayoutDashboard />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/send-mail">
          <Send />
          <span>Send Email</span>
        </NavLink>

        <NavLink to="/history">
          <History />
          <span>Email History</span>
        </NavLink>

        <NavLink to="/recipients">
          <Users />
          <span>Recipients</span>
        </NavLink>

        <NavLink to="/templates">
          <FileText />
          <span>Email Templates</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings">
          <Settings />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;