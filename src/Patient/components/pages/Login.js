import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const sendOtp = async () => {
    try {
      await API.post("/login/send-otp", { email: email });

      localStorage.setItem("email", email);
      localStorage.setItem("flow", "login");

      navigate("/verify-otp");
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "OTP failed");
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email"
      />

      <button onClick={sendOtp}>Send OTP</button>

      <p style={{ color: "red" }}>{msg}</p>

      <p>
        Not registered? <a href="/register">Register</a>
      </p>
    </div>
  );
}

export default Login;
