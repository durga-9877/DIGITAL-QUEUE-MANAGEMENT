import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();

  const verifyOtp = async () => {
    try {
      const email = localStorage.getItem("email");
      const type = localStorage.getItem("flow"); // register / login

      const res = await API.post("/verify-otp", {
  email: email,
  otp: otp
});


      localStorage.setItem("token", res.data.token);

      // 🔀 redirect logic
      if (type === "register") {
        navigate("/profile");   // mandatory profile
      } else {
        navigate("/dashboard"); // login direct
      }
    } catch (err) {
      alert(err.response?.data?.detail || "OTP verification failed");
    }
  };

  return (
    <div>
      <h2>Verify OTP</h2>

      <input
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />

      <button onClick={verifyOtp}>Verify</button>
    </div>
  );
}

export default VerifyOtp;
