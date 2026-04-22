import { useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";

function DoctorVerifyOtp() {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const verify = async () => {
    try {
      const email = localStorage.getItem("doctor_email") || localStorage.getItem("email");

      if (!email) {
        setMsg("Email not found. Please login again.");
        return;
      }

      const res = await API.post("/verify-otp", {
        email,
        otp,
        type: "doctor"
      });

      // Check if user has doctor role
      if (res.data.role !== "doctor") {
        setMsg("Access denied. Doctor account required.");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      navigate("/doctor/dashboard");
    } catch (err) {
      setMsg(err.response?.data?.detail || "OTP verification failed");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px" }}>
      <h2>Verify OTP</h2>
      <input 
        placeholder="Enter OTP" 
        value={otp}
        onChange={e => setOtp(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      />
      <button 
        onClick={verify}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      >
        Verify
      </button>
      {msg && <p style={{ color: "red" }}>{msg}</p>}
    </div>
  );
}

export default DoctorVerifyOtp;


