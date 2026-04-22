import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function HospitalLogin() {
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
      const res = await API.post("/hospital/login", { email, password });

      // Save token and user info
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("email", res.data.email);
      localStorage.setItem("hospital_email", res.data.email);

      // Redirect to dashboard
      navigate("/hospital/dashboard");
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "Login failed. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px" }}>
      <h2>Hospital Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter @hospital.com email (e.g., apollo@hospital.com)"
          style={{ width: "100%", padding: "10px", marginBottom: "10px", boxSizing: "border-box" }}
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          style={{ width: "100%", padding: "10px", marginBottom: "10px", boxSizing: "border-box" }}
          required
        />
        <p style={{ fontSize: "12px", color: "#666", marginBottom: "10px" }}>
          Note: Only @hospital.com emails are allowed for hospital login
        </p>

        <button 
          type="submit"
          disabled={loading}
          style={{ 
            width: "100%", 
            padding: "10px", 
            marginBottom: "10px",
            background: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {msg && (
        <p style={{ color: msg.includes("successful") ? "green" : "red", marginTop: "10px" }}>
          {msg}
        </p>
      )}

      <p style={{ marginTop: "20px", fontSize: "14px", textAlign: "center" }}>
        Don't have an account?{" "}
        <a href="/hospital/register" style={{ color: "#007bff", textDecoration: "none" }}>
          Register Hospital
        </a>
      </p>
    </div>
  );
}

export default HospitalLogin;

