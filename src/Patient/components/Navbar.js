import { Link } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const token = localStorage.getItem("token");
  const [open, setOpen] = useState(false);

  const logout = () => {
    // Clear all localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("hospital_email");
    localStorage.removeItem("doctor_email");
    
    // Prevent back button from going to logged-in pages
    window.history.replaceState(null, "", "/");
    
    // Redirect to home page
    window.location.href = "/";
  };

  return (
    <div style={{ 
      padding: "15px 30px", 
      background: "rgba(255, 255, 255, 0.95)",
      borderBottom: "1px solid rgba(0,0,0,0.1)",
      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      position: "sticky",
      top: 0,
      zIndex: 100
    }}>
      <b style={{ fontSize: "18px", color: "#2c3e50" }}>🏥 Hospital Queue System</b>

      <span style={{ float: "right", position: "relative" }}>
        {!token ? (
          <>
            <Link to="/register">Register</Link> |{" "}
            <Link to="/login">Login</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" style={{ marginRight: "10px", textDecoration: "none", color: "#007bff" }}>
              Dashboard
            </Link>
            <Link to="/payment" style={{ marginRight: "10px", textDecoration: "none", color: "#007bff" }}>
              Payments
            </Link>
            <Link to="/token-history" style={{ marginRight: "10px", textDecoration: "none", color: "#007bff" }}>
              Appointments
            </Link>
            <Link to="/payment-history" style={{ marginRight: "10px", textDecoration: "none", color: "#007bff" }}>
              Payment History
            </Link>
            <Link to="/profile" style={{ marginRight: "10px", textDecoration: "none", color: "#007bff" }}>
              Profile
            </Link>
            <button 
              onClick={logout}
              style={{
                padding: "5px 15px",
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Logout
            </button>
          </>
        )}
      </span>
    </div>
  );
}

export default Navbar;
