import { useNavigate } from "react-router-dom";

function DoctorNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear all localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("doctor_email");
    
    // Prevent back button from going to logged-in pages
    window.history.replaceState(null, "", "/doctor/login");
    
    // Redirect to login page
    navigate("/doctor/login", { replace: true });
  };

  return (
    <nav style={{
      background: "#0066cc",
      color: "white",
      padding: "15px 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    }}>
      <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "600" }}>👨‍⚕️ Doctor Portal</h2>
      <div>
        <button
          onClick={() => navigate("/doctor/dashboard")}
          style={{
            marginRight: "10px",
            padding: "8px 15px",
            background: "transparent",
            color: "white",
            border: "1px solid white",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "background 0.3s"
          }}
          onMouseOver={(e) => e.target.style.background = "rgba(255,255,255,0.1)"}
          onMouseOut={(e) => e.target.style.background = "transparent"}
        >
          Dashboard
        </button>
        <button
          onClick={handleLogout}
          style={{
            padding: "8px 15px",
            background: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "background 0.3s"
          }}
          onMouseOver={(e) => e.target.style.background = "#c82333"}
          onMouseOut={(e) => e.target.style.background = "#dc3545"}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default DoctorNavbar;


