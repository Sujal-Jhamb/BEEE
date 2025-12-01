import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function VoterDashboard() {
  const [elections, setElections] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const res = await api.get("/elections");
        setElections(res.data);
      } catch (err) {
        setMessage("Failed to load elections");
      }
    };
    fetchElections();
  }, []);

  const statusClass = (status) => {
    if (status === "ongoing") return "status-pill status-ongoing";
    if (status === "completed") return "status-pill status-completed";
    return "status-pill status-upcoming";
  };

  return (
    <div className="card">
      <h2 className="page-title">My Elections</h2>
      <p className="small">View all elections available for you to vote in.</p>
      {message && <p className="message error">{message}</p>}
      {elections.length === 0 && !message && (
        <p className="small">No elections are currently configured.</p>
      )}
      {elections.map((e) => (
        <div key={e._id} className="candidate-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3>{e.title}</h3>
              <p className="small">{e.description}</p>
            </div>
            <span className={statusClass(e.status)}>{e.status.toUpperCase()}</span>
          </div>
          <Link to={`/elections/${e._id}`}>
            <button style={{ marginTop: 8 }}>View / Vote</button>
          </Link>
        </div>
      ))}
    </div>
  );
}
