import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../../../services/api";
import BookToken from "../BookToken";
import MyToken from "../MyToken";
import Navbar from "../Navbar";

function Dashboard() {
  const [msg, setMsg] = useState("");
  const location = useLocation();

  useEffect(() => {
    API.get("/dashboard")
      .then((res) => setMsg(res.data.message))
      .catch((err) => {
        if (err.response?.status !== 401 && err.response?.status !== 403) {
          setMsg("Error loading dashboard");
        }
      });
  }, []);

  return (
    <div>
      <Navbar />

      <div style={{ padding: "20px" }}>

        {/* ✅ SUCCESS MESSAGE */}
        {location.state?.success && (
          <div style={{
            background: "#d4edda",
            color: "#155724",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "5px"
          }}>
            {location.state.success}
          </div>
        )}

        <h2>{msg}</h2>

        <hr />
        <BookToken />

        <hr />
        <MyToken />
      </div>
    </div>
  );
}

export default Dashboard;