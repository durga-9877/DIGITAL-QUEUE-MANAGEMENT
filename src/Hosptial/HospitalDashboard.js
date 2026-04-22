import { useEffect, useState } from "react";
import API from "../../../services/api";
import QueueView from "../QueueView";
import HospitalNavbar from "../HospitalNavbar";
import { useNavigate } from "react-router-dom";


function HospitalDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");

  // IMPORTANT: direct home + no back
  navigate("/", { replace: true });
};


  const loadStats = async () => {
    try {
      const res = await API.get("/hospital/stats");
      setStats(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading stats:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        // Unauthorized - redirect to login
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        window.location.href = "/hospital/login";
        return;
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
<HospitalNavbar onLogout={handleLogout} />
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <HospitalNavbar onLogout={handleLogout} />
      <div style={{ padding: "20px" }}>
        <h2>Hospital Dashboard</h2>
        
        {stats && (
          <>
            <div style={{ display: "flex", gap: "20px", marginBottom: "30px", flexWrap: "wrap" }}>
              <div style={{ padding: "15px", background: "#f0f0f0", borderRadius: "8px", minWidth: "150px" }}>
                <h3 style={{ margin: 0, fontSize: "32px" }}>{stats.waiting}</h3>
                <p style={{ margin: "5px 0 0 0" }}>Waiting</p>
              </div>
              <div style={{ padding: "15px", background: "#fff3cd", borderRadius: "8px", minWidth: "150px" }}>
                <h3 style={{ margin: 0, fontSize: "32px" }}>{stats.called}</h3>
                <p style={{ margin: "5px 0 0 0" }}>Called</p>
              </div>
              <div style={{ padding: "15px", background: "#d4edda", borderRadius: "8px", minWidth: "150px" }}>
                <h3 style={{ margin: 0, fontSize: "32px" }}>{stats.completed}</h3>
                <p style={{ margin: "5px 0 0 0" }}>Total Completed</p>
              </div>
              <div style={{ padding: "15px", background: "#cfe2ff", borderRadius: "8px", minWidth: "150px" }}>
                <h3 style={{ margin: 0, fontSize: "32px" }}>{stats.today_completed || 0}</h3>
                <p style={{ margin: "5px 0 0 0" }}>Today's Completed</p>
              </div>
            </div>

            {stats.department_counts && Object.keys(stats.department_counts).length > 0 && (
              <div style={{ marginBottom: "30px" }}>
                <h3>Department-wise Waiting Tokens</h3>
                <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginTop: "10px" }}>
                  {Object.entries(stats.department_counts).map(([dept, count]) => (
                    <div 
                      key={dept}
                      style={{ 
                        padding: "12px 20px", 
                        background: "#e7f3ff", 
                        borderRadius: "8px",
                        border: "1px solid #b3d9ff"
                      }}
                    >
                      <strong>{dept}:</strong> {count} waiting
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <hr />
        
        <QueueView />
      </div>
    </div>
  );
}

export default HospitalDashboard;

