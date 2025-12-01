import { useEffect, useState } from "react";
import api from "../api";

export default function AdminDashboard() {
  const [elections, setElections] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: ""
  });
  const [candidateForm, setCandidateForm] = useState({
    electionId: "",
    name: "",
    party: ""
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const loadElections = async () => {
    try {
      const res = await api.get("/elections");
      setElections(res.data);
    } catch (err) {
      setMessageType("error");
      setMessage("Failed to load elections");
    }
  };

  useEffect(() => {
    loadElections();
  }, []);

  const handleElectionChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/elections", form);
      setMessageType("success");
      setMessage("Election created");
      setForm({ title: "", description: "", startTime: "", endTime: "" });
      await loadElections();
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to create election");
    }
  };

  const handleCandidateChange = (e) => {
    setCandidateForm({ ...candidateForm, [e.target.name]: e.target.value });
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const { electionId, name, party } = candidateForm;
      await api.post(`/admin/elections/${electionId}/candidates`, { name, party });
      setMessageType("success");
      setMessage("Candidate added");
      setCandidateForm({ electionId: "", name: "", party: "" });
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to add candidate");
    }
  };

  const updateStatus = async (id, status) => {
    setMessage("");
    try {
      await api.patch(`/admin/elections/${id}/status`, { status });
      setMessageType("success");
      setMessage("Status updated");
      await loadElections();
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to update status");
    }
  };

  const statusClass = (status) => {
    if (status === "ongoing") return "status-pill status-ongoing";
    if (status === "completed") return "status-pill status-completed";
    return "status-pill status-upcoming";
  };

  return (
    <div className="layout-two-col">
      <div className="card">
        <h2 className="page-title">Create Election</h2>
        <form onSubmit={handleCreateElection}>
          <input
            name="title"
            placeholder="Election Title"
            value={form.title}
            onChange={handleElectionChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleElectionChange}
            rows={3}
          />
          <label className="small">Start Time</label>
          <input
            name="startTime"
            type="datetime-local"
            value={form.startTime}
            onChange={handleElectionChange}
            required
          />
          <label className="small">End Time</label>
          <input
            name="endTime"
            type="datetime-local"
            value={form.endTime}
            onChange={handleElectionChange}
            required
          />
          <button type="submit">Create Election</button>
        </form>
      </div>

      <div className="card">
        <h2 className="page-title">Add Candidate & Manage Elections</h2>
        <form onSubmit={handleAddCandidate}>
          <select
            name="electionId"
            value={candidateForm.electionId}
            onChange={handleCandidateChange}
            required
          >
            <option value="">Select Election</option>
            {elections.map((e) => (
              <option key={e._id} value={e._id}>
                {e.title}
              </option>
            ))}
          </select>
          <input
            name="name"
            placeholder="Candidate Name"
            value={candidateForm.name}
            onChange={handleCandidateChange}
            required
          />
          <input
            name="party"
            placeholder="Party (optional)"
            value={candidateForm.party}
            onChange={handleCandidateChange}
          />
          <button type="submit">Add Candidate</button>
        </form>

        <h3 style={{ marginTop: 12, marginBottom: 8 }}>All Elections</h3>
        {message && (
          <p className={`message ${messageType === "error" ? "error" : "success"}`}>
            {message}
          </p>
        )}
        {elections.map((e) => (
          <div key={e._id} className="candidate-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <strong>{e.title}</strong>
                <p className="small">{e.description}</p>
              </div>
              <span className={statusClass(e.status)}>{e.status.toUpperCase()}</span>
            </div>
            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button onClick={() => updateStatus(e._id, "upcoming")}>Upcoming</button>
              <button onClick={() => updateStatus(e._id, "ongoing")}>Ongoing</button>
              <button onClick={() => updateStatus(e._id, "completed")}>Completed</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
