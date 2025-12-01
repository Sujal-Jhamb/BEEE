import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    aadhaar: "",
    voterId: ""
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.aadhaar && !form.voterId) {
      setMessageType("error");
      setMessage("Please provide either Aadhaar number or Voter ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register-init", form);
      setMessageType("success");
      setMessage(res.data.message || "OTP sent. Please verify.");
      navigate("/verify-otp", { state: { email: form.email } });
    } catch (err) {
      setMessageType("error");
      setMessage(
        err.response?.data?.message || "Error occurred, please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="page-title">Voter Registration</h2>
      <p className="small">
        Register using your Aadhaar or Voter ID. An OTP will be sent to your mobile number for verification.
      </p>
      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Create Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <input
          name="phone"
          placeholder="Mobile Number (linked to Aadhaar/Voter ID)"
          value={form.phone}
          onChange={handleChange}
          required
        />
        <input
          name="aadhaar"
          placeholder="Aadhaar Number (optional)"
          value={form.aadhaar}
          onChange={handleChange}
        />
        <input
          name="voterId"
          placeholder="Voter ID (optional)"
          value={form.voterId}
          onChange={handleChange}
        />
        <p className="small">
          <strong>Note:</strong> At least one of Aadhaar or Voter ID is required.
        </p>
        <button type="submit" disabled={loading}>
          {loading ? "Sending OTP..." : "Register & Get OTP"}
        </button>
      </form>
      {message && (
        <p className={`message ${messageType === "error" ? "error" : "success"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
