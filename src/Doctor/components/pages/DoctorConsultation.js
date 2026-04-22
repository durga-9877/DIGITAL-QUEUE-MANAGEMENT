import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../../../services/api";
import DoctorNavbar from "../DoctorNavbar";

function DoctorConsultation() {
  const { tokenNumber } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const department = searchParams.get("department");
  const patientEmail = searchParams.get("email");

  const [patient, setPatient] = useState(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [tests, setTests] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (patientEmail) {
      API.get("/doctor/patient-details", {
        params: { email: patientEmail }
      })
        .then((res) => setPatient(res.data))
        .catch(() => setPatient(null));
    }
  }, [patientEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!diagnosis.trim()) {
      setMsg("❌ Diagnosis is required");
      return;
    }

    try {
      await API.post("/doctor/save-report", {
        department,
        token_number: parseInt(tokenNumber, 10),
        patient_email: patientEmail,
        diagnosis,
        prescription,
        tests_advised: tests,
        notes
      });

      setMsg("✅ Report saved and token marked as completed");

      setTimeout(() => {
        navigate("/doctor/dashboard");
      }, 1500);
    } catch (err) {
      setMsg(
        err.response?.data?.detail ||
          err.message ||
          "Error saving consultation report"
      );
    }
  };

  return (
    <div>
      <DoctorNavbar />

      <div style={{ maxWidth: "800px", margin: "30px auto", padding: "20px" }}>
        <h2>Consultation Report</h2>
        <p style={{ color: "#555" }}>
          Token <b>#{tokenNumber}</b> | Department: <b>{department}</b>
        </p>

        {patient && (
          <div
            style={{
              padding: "15px",
              background: "#f8f9fa",
              borderRadius: "8px",
              marginBottom: "20px"
            }}
          >
            <h3>Patient Details</h3>
            <p>
              <b>Name:</b> {patient.name || "-"}
            </p>
            <p>
              <b>Age:</b> {patient.age || "-"}
            </p>
            <p>
              <b>Gender:</b> {patient.gender || "-"}
            </p>
            <p>
              <b>Email:</b> {patient.email}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "15px" }}>
            <label>
              <b>Diagnosis / Final Impression</b>
            </label>
            <br />
            <textarea
              rows="3"
              style={{ width: "100%", padding: "8px" }}
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Type main diagnosis / problem here..."
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label>
              <b>Prescription / Medicines</b>
            </label>
            <br />
            <textarea
              rows="3"
              style={{ width: "100%", padding: "8px" }}
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
              placeholder="Medicine name, dosage, frequency..."
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label>
              <b>Tests Advised</b>
            </label>
            <br />
            <textarea
              rows="2"
              style={{ width: "100%", padding: "8px" }}
              value={tests}
              onChange={(e) => setTests(e.target.value)}
              placeholder="e.g. Blood test, X-ray, MRI..."
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label>
              <b>Notes / Advice</b>
            </label>
            <br />
            <textarea
              rows="2"
              style={{ width: "100%", padding: "8px" }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any extra notes or follow-up advice..."
            />
          </div>

          {msg && (
            <p
              style={{
                color: msg.startsWith("✅") ? "green" : "red",
                marginBottom: "10px"
              }}
            >
              {msg}
            </p>
          )}

          <button
            type="submit"
            style={{
              padding: "10px 20px",
              background: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Save Report & Complete Token
          </button>
        </form>
      </div>
    </div>
  );
}

export default DoctorConsultation;


