import { Bell, Search, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <div>
        <h2>BulkMail Dashboard</h2>
        <p>Manage your email campaigns easily</p>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search..." />
        </div>

        <Bell size={22} />

        <div className="profile">
          <UserCircle size={32} />
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
