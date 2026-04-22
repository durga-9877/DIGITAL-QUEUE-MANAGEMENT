import { useEffect, useState, useCallback } from "react";
import API from "../../../services/api";
import HospitalNavbar from "../HospitalNavbar";

function HospitalConsultations() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState("");

  const loadConsultations = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (departmentFilter) params.append("department", departmentFilter);
      
      const res = await API.get(`/hospital/consultations?${params.toString()}`);
      setConsultations(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading consultations:", err);
      setLoading(false);
    }
  }, [departmentFilter]);

  useEffect(() => {
    loadConsultations();
    const interval = setInterval(loadConsultations, 10000); // Auto-refresh every 10 seconds
    return () => clearInterval(interval);
  }, [loadConsultations]);

  return (
    <div>
      <HospitalNavbar />
      <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
        <h2>📋 Doctor Consultation Reports</h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          View all consultation reports submitted by doctors
        </p>

        {/* Filter */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Filter by Department:
          </label>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ddd",
              minWidth: "200px"
            }}
          >
            <option value="">All Departments</option>
            <option value="General">General</option>
            <option value="ENT">ENT</option>
            <option value="Dental">Dental</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
          </select>
        </div>

        {/* Consultations Table */}
        {loading ? (
          <p>Loading consultations...</p>
        ) : consultations.length === 0 ? (
          <div style={{
            padding: "40px",
            textAlign: "center",
            background: "#f8f9fa",
            borderRadius: "8px"
          }}>
            <h3>No consultation reports found</h3>
            <p>Doctors will appear here once they submit consultation reports.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
              <thead>
                <tr style={{ background: "#f0f0f0" }}>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Token #</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Department</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Patient Email</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Doctor</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Diagnosis</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Prescription</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Tests</th>
                  <th style={{ padding: "12px", border: "1px solid #ddd", textAlign: "left" }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {consultations.map((consultation, index) => (
                  <tr key={index} style={{ background: index % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                    <td style={{ padding: "12px", border: "1px solid #ddd", fontWeight: "bold" }}>
                      #{consultation.token_number}
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd" }}>
                      {consultation.department}
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd" }}>
                      {consultation.patient_email}
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd" }}>
                      <span style={{
                        padding: "4px 8px",
                        background: "#e7f3ff",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: "500"
                      }}>
                        👨‍⚕️ {consultation.doctor_email || "N/A"}
                      </span>
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd", maxWidth: "200px" }}>
                      <div style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }} title={consultation.diagnosis}>
                        {consultation.diagnosis || "-"}
                      </div>
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd", maxWidth: "200px" }}>
                      <div style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }} title={consultation.prescription}>
                        {consultation.prescription || "-"}
                      </div>
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd", maxWidth: "150px" }}>
                      <div style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }} title={consultation.tests_advised}>
                        {consultation.tests_advised || "-"}
                      </div>
                    </td>
                    <td style={{ padding: "12px", border: "1px solid #ddd" }}>
                      {consultation.created_at 
                        ? new Date(consultation.created_at).toLocaleString() 
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default HospitalConsultations;



