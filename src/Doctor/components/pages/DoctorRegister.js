import { useState } from "react";
import API from "../../../services/api";
import { useNavigate } from "react-router-dom";

function DoctorRegister() {
  const [doctorName, setDoctorName] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg("");
    
    if (!doctorName || !department || !password || !confirmPassword) {
      setMsg("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setMsg("Password must be at least 6 characters long");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/doctor/register", {
        doctor_name: doctorName,
        department: department,
        password: password
      });

      setMsg(`✅ ${res.data.message}. Your email: ${res.data.doctor_email}`);
      
      setTimeout(() => {
        navigate("/doctor/login");
      }, 3000);
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "Registration failed");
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
        <h2 style={{ color: "#0066cc", marginBottom: "10px" }}>👨‍⚕️ Doctor Registration</h2>
        <p style={{ color: "#666", fontSize: "14px" }}>Create your doctor account</p>
      </div>
      
      <form onSubmit={handleRegister}>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#333", fontWeight: "500" }}>
            Doctor Name
          </label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Enter your full name (e.g., Dr. John Smith)"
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
            Department
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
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
          >
            <option value="">Select Department</option>
            <option value="General">General</option>
            <option value="ENT">ENT</option>
            <option value="Dental">Dental</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
          </select>
        </div>
        
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", color: "#333", fontWeight: "500" }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password (min 6 characters)"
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
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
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
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      {msg && (
        <div style={{
          padding: "12px",
          marginTop: "15px",
          borderRadius: "5px",
          background: msg.includes("✅") ? "#d4edda" : "#f8d7da",
          color: msg.includes("✅") ? "#155724" : "#721c24",
          fontSize: "14px"
        }}>
          {msg}
        </div>
      )}

      <p style={{ marginTop: "20px", fontSize: "14px", textAlign: "center", color: "#666" }}>
        Already have an account?{" "}
        <a href="/doctor/login" style={{ color: "#0066cc", textDecoration: "none", fontWeight: "500" }}>
          Login here
        </a>
      </p>
    </div>
  );
}

export default DoctorRegister;



