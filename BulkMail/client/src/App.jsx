import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import SendMail from "./pages/SendMail";
import EmailHistory from "./pages/EmailHistory";
import Recipients from "./pages/Recipients";
import Templates from "./pages/Templates";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />

        <div className="main-content">
          <Navbar />

          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/home" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/send-mail" element={<SendMail />} />
            <Route path="/history" element={<EmailHistory />} />
            <Route path="/recipients" element={<Recipients />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;