import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function HospitalLogin() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const sendOtp = async () => {
    try {
      await API.post("/login/send-otp", { email: email });

      localStorage.setItem("hospital_email", email);
      localStorage.setItem("email", email); // Also set for verify-otp compatibility
      localStorage.setItem("flow", "hospital");

      navigate("/hospital/verify-otp");
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "OTP failed");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px" }}>
      <h2>Hospital Login</h2>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter hospital email"
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      />

      <button 
        onClick={sendOtp}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      >
        Send OTP
      </button>

      <p style={{ color: "red" }}>{msg}</p>
    </div>
  );
}

export default HospitalLogin;

