import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

export default function ElectionDetails() {
  const { id } = useParams();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedCandidateId, setVotedCandidateId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const loadData = async () => {
    try {
      const res = await api.get(`/elections/${id}`);
      setElection(res.data.election);
      setCandidates(res.data.candidates);
      setHasVoted(res.data.hasVoted);
      setVotedCandidateId(res.data.votedCandidateId);
    } catch (err) {
      setMessageType("error");
      setMessage("Failed to load election");
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleVote = async (candidateId) => {
    setMessage("");
    try {
      const res = await api.post(`/elections/${id}/vote`, { candidateId });
      setMessageType("success");
      setMessage(res.data.message || "Voted successfully");
      await loadData();
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Failed to vote");
    }
  };

  const handleViewResults = async () => {
    setMessage("");
    try {
      const res = await api.get(`/elections/${id}/results`);
      const candidatesResult = res.data.candidates;
      setCandidates(candidatesResult);
      setMessageType("success");
      setMessage("Results loaded (sorted by vote count)");
    } catch (err) {
      setMessageType("error");
      setMessage(err.response?.data?.message || "Results not available");
    }
  };

  if (!election) return <div className="card">Loading...</div>;

  const statusClass = (status) => {
    if (status === "ongoing") return "status-pill status-ongoing";
    if (status === "completed") return "status-pill status-completed";
    return "status-pill status-upcoming";
  };

  return (
    <div className="card layout-two-col">
      <div>
        <h2 className="page-title">{election.title}</h2>
        <p className="small">{election.description}</p>
        <div style={{ marginTop: 8, marginBottom: 8 }}>
          <span className={statusClass(election.status)}>{election.status.toUpperCase()}</span>
        </div>
        {message && (
          <p className={`message ${messageType === "error" ? "error" : "success"}`}>
            {message}
          </p>
        )}
        {election.status === "completed" && (
          <button style={{ marginTop: 8 }} onClick={handleViewResults}>
            Refresh Results
          </button>
        )}
      </div>
      <div>
        <h3 style={{ marginBottom: 8 }}>Candidates</h3>
        {candidates.map((c) => (
          <div
            key={c._id}
            className={
              "candidate-card" + (votedCandidateId === c._id ? " highlight" : "")
            }
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <strong>{c.name}</strong>
                {c.party && <span className="small"> · {c.party}</span>}
                {typeof c.voteCount !== "undefined" && election.status === "completed" && (
                  <p className="small">Votes: {c.voteCount}</p>
                )}
              </div>
              {!hasVoted && election.status === "ongoing" && (
                <button onClick={() => handleVote(c._id)}>Vote</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
