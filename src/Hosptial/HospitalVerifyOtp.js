import { useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";

function HospitalVerifyOtp() {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const verify = async () => {
    try {
      const email = localStorage.getItem("hospital_email") || localStorage.getItem("email");

      if (!email) {
        setMsg("Email not found. Please login again.");
        return;
      }

      const res = await API.post("/verify-otp", {
        email,
        otp,
        type: "hospital"
      });

      // Check if user has hospital role
      if (res.data.role !== "hospital") {
        setMsg("Access denied. Hospital account required.");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      navigate("/hospital/dashboard");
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

export default HospitalVerifyOtp;
