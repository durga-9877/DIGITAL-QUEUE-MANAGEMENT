import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function DoctorLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("");
    
    if (!email || !password) {
      setMsg("Please enter both email and password");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/doctor/login", { email, password });

      // Save token and user info
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("email", res.data.email);
      localStorage.setItem("doctor_email", res.data.email);

      // Redirect to dashboard
      navigate("/doctor/dashboard");
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "Login failed. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: "450px", 
      margin: "50px auto", 
      padding: "40px",
      background: "#ffffff",
      borderRadius: "10px",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    }}>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h2 style={{ color: "#0066cc", marginBottom: "10px" }}>👨‍⚕️ Doctor Portal</h2>
        <p style={{ color: "#666", fontSize: "14px" }}>Access your medical dashboard</p>
      </div>
      
      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#333", fontWeight: "500" }}>
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter @hospital.com email (e.g., dr.smith@hospital.com)"
            style={{ 
              width: "100%", 
              padding: "12px", 
              marginBottom: "5px", 
              boxSizing: "border-box",
              border: "1px solid #ddd",
              borderRadius: "5px",
              fontSize: "14px"
            }}
            required
          />
        </div>
        
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#333", fontWeight: "500" }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            style={{ 
              width: "100%", 
              padding: "12px", 
              marginBottom: "5px", 
              boxSizing: "border-box",
              border: "1px solid #ddd",
              borderRadius: "5px",
              fontSize: "14px"
            }}
            required
          />
        </div>
        
        <p style={{ fontSize: "12px", color: "#666", marginBottom: "20px" }}>
          Note: Only @hospital.com emails are allowed for doctor login
        </p>

        <button 
          type="submit"
          disabled={loading}
          style={{ 
            width: "100%", 
            padding: "12px", 
            marginBottom: "15px",
            background: loading ? "#ccc" : "#0066cc",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "16px",
            fontWeight: "bold",
            transition: "background 0.3s"
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {msg && (
        <div style={{
          padding: "12px",
          marginTop: "15px",
          borderRadius: "5px",
          background: msg.includes("successful") ? "#d4edda" : "#f8d7da",
          color: msg.includes("successful") ? "#155724" : "#721c24",
          fontSize: "14px"
        }}>
          {msg}
        </div>
      )}

      <p style={{ marginTop: "20px", fontSize: "14px", textAlign: "center", color: "#666" }}>
        Don't have an account?{" "}
        <a href="/doctor/register" style={{ color: "#0066cc", textDecoration: "none", fontWeight: "500" }}>
          Register as Doctor
        </a>
      </p>
    </div>
  );
}

export default DoctorLogin;
