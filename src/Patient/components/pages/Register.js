import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function Register() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const sendOtp = async () => {
    if (!email) {
      setMsg("Please enter your email address");
      return;
    }

    try {
      setMsg(""); // Clear previous messages
      await API.post("/register/send-otp", { email: email });

      localStorage.setItem("email", email);
      localStorage.setItem("flow", "register");

      navigate("/verify-otp");
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Failed to send OTP";
      setMsg(errorMsg);
      
      // If email already exists, suggest login
      if (err.response?.status === 409) {
        setTimeout(() => {
          if (window.confirm("This email is already registered. Would you like to go to the login page?")) {
            navigate("/login");
          }
        }, 2000);
      }
    }
  };


  return (
    <div>
      <h2>Register</h2>
      <input
        type="email"
        placeholder="Enter your email (Gmail, Yahoo, etc.)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      />
      <p style={{ fontSize: "12px", color: "#666", marginBottom: "10px" }}>
        Note: Use regular email (Gmail, Yahoo, etc.). @hospital.com emails are for hospital staff only.
      </p>
      <button onClick={sendOtp} style={{ width: "100%", padding: "10px", marginBottom: "10px" }}>
        Send OTP
      </button>

      {msg && (
        <div style={{
          padding: "10px",
          marginBottom: "10px",
          borderRadius: "4px",
          background: msg.includes("already registered") ? "#fff3cd" : "#f8d7da",
          color: msg.includes("already registered") ? "#856404" : "#721c24",
          border: `1px solid ${msg.includes("already registered") ? "#ffeaa7" : "#f5c6cb"}`
        }}>
          {msg}
          {msg.includes("already registered") && (
            <div style={{ marginTop: "10px" }}>
              <a href="/login" style={{ color: "#007bff", textDecoration: "underline" }}>
                Click here to login instead
              </a>
            </div>
          )}
        </div>
      )}

      <p style={{ marginTop: "20px", textAlign: "center" }}>
        Already registered? <a href="/login" style={{ color: "#007bff" }}>Login here</a>
      </p>
    </div>
  );
}

export default Register;
