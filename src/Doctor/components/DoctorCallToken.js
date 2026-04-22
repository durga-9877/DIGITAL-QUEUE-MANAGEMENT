import { useState } from "react";
import API from "../../services/api";

function DoctorCallToken({ department, onTokenCalled }) {
  const [msg, setMsg] = useState("");

  const callNext = async () => {
    try {
      const res = await API.post("/doctor/call-next", { department: department });
      setMsg(`✅ Token #${res.data.token_number} called!`);
      onTokenCalled();
      
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      console.error("Call next error:", err);
      let errorMsg = "Error calling token";
      
      if (err.response) {
        if (err.response.status === 404) {
          errorMsg = err.response.data?.detail || "Endpoint not found. Please restart backend server.";
        } else if (err.response.status === 403) {
          errorMsg = "Access denied. Please login as doctor.";
        } else if (err.response.status === 401) {
          errorMsg = "Unauthorized. Please login again.";
        } else {
          errorMsg = err.response.data?.detail || err.message || "Error calling token";
        }
      } else {
        errorMsg = err.message || "Network error";
      }
      
      setMsg(`❌ ${errorMsg}`);
      setTimeout(() => setMsg(""), 5000);
    }
  };

  const completeToken = async () => {
    const tokenNumber = prompt("Enter token number to mark as completed:");
    if (!tokenNumber) return;

    try {
      const num = parseInt(tokenNumber);
      if (isNaN(num)) {
        setMsg("❌ Please enter a valid token number");
        return;
      }

      await API.post("/doctor/complete-token", {
        department: department,
        token_number: num
      });
      setMsg(`✅ Token #${tokenNumber} marked as completed!`);
      onTokenCalled();
      
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Error completing token";
      setMsg(`❌ ${errorMsg}`);
      setTimeout(() => setMsg(""), 5000);
    }
  };

  return (
    <div style={{ 
      padding: "15px", 
      background: "#f8f9fa", 
      borderRadius: "8px", 
      marginBottom: "20px" 
    }}>
      <h4>Department: {department}</h4>
      
      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
        <button 
          onClick={callNext}
          style={{
            padding: "10px 20px",
            background: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Call Next Patient
        </button>
        
        <button 
          onClick={completeToken}
          style={{
            padding: "10px 20px",
            background: "#17a2b8",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Mark as Completed
        </button>
      </div>

      {msg && (
        <p style={{ 
          marginTop: "10px", 
          color: msg.includes("✅") ? "green" : "red" 
        }}>
          {msg}
        </p>
      )}
    </div>
  );
}

export default DoctorCallToken;