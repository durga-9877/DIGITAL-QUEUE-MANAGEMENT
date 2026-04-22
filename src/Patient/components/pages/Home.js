import { Link } from "react-router-dom";
import Navbar from "../Navbar";

function Home() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      backgroundImage: `
        url('data:image/svg+xml;utf8,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>'),
        linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%)
      `,
      backgroundSize: "50px 50px, cover",
      backgroundPosition: "0 0, center",
      position: "relative"
    }}>
      <Navbar />
      <div style={{ 
        padding: "40px", 
        textAlign: "center",
        position: "relative",
        zIndex: 1
      }}>
        <div style={{
          background: "rgba(255, 255, 255, 0.95)",
          borderRadius: "15px",
          padding: "40px",
          maxWidth: "1200px",
          margin: "0 auto",
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)"
        }}>
          <h1 style={{ 
            color: "#2c3e50", 
            marginBottom: "15px",
            fontSize: "2.5rem",
            fontWeight: "700"
          }}>
            Digital Queue Management System
          </h1>
          <p style={{ 
            color: "#555", 
            fontSize: "1.1rem",
            marginBottom: "40px"
          }}>
            Book tokens online and avoid hospital waiting lines
          </p>

          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", 
            gap: "30px",
            marginTop: "20px"
          }}>
            <div style={{
              padding: "30px",
              border: "2px solid #007bff",
              borderRadius: "15px",
              background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
              boxShadow: "0 5px 15px rgba(0, 123, 255, 0.2)",
              transition: "transform 0.3s, box-shadow 0.3s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(0, 123, 255, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 5px 15px rgba(0, 123, 255, 0.2)";
            }}>
              <h3 style={{ color: "#007bff", marginBottom: "20px" }}>Patient Portal</h3>
              <p style={{ marginBottom: "20px", color: "#666" }}>
                Book tokens, view appointments, and make payments
              </p>
              <Link to="/login" style={{ textDecoration: "none", marginRight: "10px" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  marginRight: "10px"
                }}>
                  Patient Login
                </button>
              </Link>
              <Link to="/register" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "transparent",
                  color: "#007bff",
                  border: "2px solid #007bff",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold"
                }}>
                  Register
                </button>
              </Link>
            </div>

            <div style={{
              padding: "30px",
              border: "2px solid #28a745",
              borderRadius: "15px",
              background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
              boxShadow: "0 5px 15px rgba(40, 167, 69, 0.2)",
              transition: "transform 0.3s, box-shadow 0.3s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(40, 167, 69, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 5px 15px rgba(40, 167, 69, 0.2)";
            }}>
              <h3 style={{ color: "#28a745", marginBottom: "20px" }}>Hospital Portal</h3>
              <p style={{ marginBottom: "20px", color: "#666" }}>
                Manage queue, view payments, and track appointments
              </p>
              <Link to="/hospital/login" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  width: "100%"
                }}>
                  Hospital Login
                </button>
              </Link>
              <Link to="/hospital/register" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "transparent",
                  color: "#28a745",
                  border: "2px solid #28a745",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  width: "100%",
                  marginTop: "10px"
                }}>
                  Register Hospital
                </button>
              </Link>
            </div>

            <div style={{
              padding: "30px",
              border: "2px solid #0066cc",
              borderRadius: "15px",
              background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
              boxShadow: "0 5px 15px rgba(0, 102, 204, 0.2)",
              transition: "transform 0.3s, box-shadow 0.3s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(0, 102, 204, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 5px 15px rgba(0, 102, 204, 0.2)";
            }}>
              <h3 style={{ color: "#0066cc", marginBottom: "20px" }}>👨‍⚕️ Doctor Portal</h3>
              <p style={{ marginBottom: "20px", color: "#666" }}>
                View patient queue, write consultation reports, and manage appointments
              </p>
              <Link to="/doctor/login" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "#0066cc",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  width: "100%"
                }}>
                  Doctor Login
                </button>
              </Link>
              <Link to="/doctor/register" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "12px 24px",
                  background: "transparent",
                  color: "#0066cc",
                  border: "2px solid #0066cc",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  width: "100%",
                  marginTop: "10px"
                }}>
                  Register as Doctor
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
