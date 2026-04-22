import { useEffect, useState } from "react";
import API from "../../../services/api";
import DoctorQueueView from "../DoctorQueueView";
import DoctorNavbar from "../DoctorNavbar";

function DoctorDashboard() {
  const [stats, setStats] = useState(null);
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDepartment();
    loadStats();
    const interval = setInterval(() => {
      loadStats();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadDepartment = async () => {
    try {
      const res = await API.get("/doctor/my-department");
      setDepartment(res.data.department);
    } catch (err) {
      console.error("Error loading department:", err);
    }
  };

  const loadStats = async () => {
    try {
      const res = await API.get("/doctor/stats");
      setStats(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading stats:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        window.location.href = "/doctor/login";
        return;
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <DoctorNavbar />
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <DoctorNavbar />
      
      <div style={{ padding: "30px", maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "30px" }}>
          <h2 style={{ color: "#0066cc", marginBottom: "10px" }}>Doctor Dashboard</h2>
          {department && (
            <div style={{
              display: "inline-block",
              padding: "8px 16px",
              background: "#e7f3ff",
              borderRadius: "20px",
              border: "1px solid #b3d9ff"
            }}>
              <span style={{ color: "#004085", fontWeight: "500" }}>
                Department: <strong>{department}</strong>
              </span>
            </div>
          )}
        </div>
        
        {stats && (
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
            gap: "20px", 
            marginBottom: "30px" 
          }}>
            <div style={{ 
              padding: "20px", 
              background: "#ffffff",
              borderRadius: "10px", 
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              borderLeft: "4px solid #ffc107"
            }}>
              <h3 style={{ margin: 0, fontSize: "36px", color: "#856404" }}>{stats.waiting}</h3>
              <p style={{ margin: "8px 0 0 0", color: "#666", fontWeight: "500" }}>Waiting Patients</p>
            </div>
            <div style={{ 
              padding: "20px", 
              background: "#ffffff",
              borderRadius: "10px", 
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              borderLeft: "4px solid #17a2b8"
            }}>
              <h3 style={{ margin: 0, fontSize: "36px", color: "#0c5460" }}>{stats.called}</h3>
              <p style={{ margin: "8px 0 0 0", color: "#666", fontWeight: "500" }}>Called</p>
            </div>
            <div style={{ 
              padding: "20px", 
              background: "#ffffff",
              borderRadius: "10px", 
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              borderLeft: "4px solid #28a745"
            }}>
              <h3 style={{ margin: 0, fontSize: "36px", color: "#155724" }}>{stats.completed_today || 0}</h3>
              <p style={{ margin: "8px 0 0 0", color: "#666", fontWeight: "500" }}>Completed Today</p>
            </div>
          </div>
        )}

        <div style={{
          background: "#ffffff",
          borderRadius: "10px",
          padding: "20px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          {department && <DoctorQueueView department={department} />}
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;


