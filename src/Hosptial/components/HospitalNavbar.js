import { useNavigate } from "react-router-dom";

function HospitalNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear all localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("hospital_email");
    localStorage.removeItem("doctor_email");
    
    // Prevent back button from going to logged-in pages
    window.history.replaceState(null, "", "/hospital/login");
    
    // Redirect to login page
    navigate("/hospital/login", { replace: true });
  };

  return (
    <nav style={{
      background: "#343a40",
      color: "white",
      padding: "15px 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    }}>
      <h2 style={{ margin: 0 }}>Hospital Queue Management</h2>
      <div>
        <button
          onClick={() => navigate("/hospital/dashboard")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Dashboard
        </button>
        <button
          onClick={() => navigate("/hospital/called-tokens")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Called Tokens
        </button>
        <button
          onClick={() => navigate("/hospital/completed-tokens")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Completed Today
        </button>
        <button
          onClick={() => navigate("/hospital/payments")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Payments
        </button>
        <button
          onClick={() => navigate("/hospital/consultations")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          📋 Doctor Reports
        </button>
        <button
          onClick={handleLogout}
          style={{
            padding: "8px 15px",
            background: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default HospitalNavbar;

