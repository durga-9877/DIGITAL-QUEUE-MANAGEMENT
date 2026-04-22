import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function HospitalRegister() {
  const [hospitalName, setHospitalName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg("");
    
    if (!hospitalName || !password || !confirmPassword) {
      setMsg("Please fill all fields");
      return;
    }

    if (password.length < 6) {
      setMsg("Password must be at least 6 characters long");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/hospital/register", { 
        hospital_name: hospitalName,
        password: password
      });

      setMsg(`✅ ${res.data.message}. Your email: ${res.data.hospital_email}`);
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/hospital/login");
      }, 2000);
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px" }}>
      <h2>Hospital Registration</h2>
      <form onSubmit={handleRegister}>
        <input
          type="text"
          value={hospitalName}
          onChange={(e) => setHospitalName(e.target.value)}
          placeholder="Enter hospital name (e.g., Apollo Hospital)"
          style={{ width: "100%", padding: "10px", marginBottom: "10px", boxSizing: "border-box" }}
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password (min 6 characters)"
          style={{ width: "100%", padding: "10px", marginBottom: "10px", boxSizing: "border-box" }}
          required
        />
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm password"
          style={{ width: "100%", padding: "10px", marginBottom: "10px", boxSizing: "border-box" }}
          required
        />
        <p style={{ fontSize: "12px", color: "#666", marginBottom: "10px" }}>
          Your email will be auto-generated as: hospital_name@hospital.com
        </p>

        <button 
          type="submit"
          disabled={loading}
          style={{ 
            width: "100%", 
            padding: "10px", 
            marginBottom: "10px",
            background: loading ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Registering..." : "Register Hospital"}
        </button>
      </form>

      {msg && (
        <p style={{ 
          color: msg.includes("✅") ? "green" : "red", 
          marginTop: "10px",
          fontSize: "14px"
        }}>
          {msg}
        </p>
      )}

      <p style={{ marginTop: "20px", fontSize: "14px", textAlign: "center" }}>
        Already have an account?{" "}
        <a href="/hospital/login" style={{ color: "#007bff" }}>
          Login
        </a>
      </p>
    </div>
  );
}

export default HospitalRegister;




