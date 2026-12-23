import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

export default function CreateComplaint() {
  const navigate = useNavigate();
  const emptyForm = { title: "", description: "", category: "", location: "" };
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const { notify } = useNotifications();
  const redirectTimer = useRef(null);
  useEffect(() => () => {
    window.clearTimeout(redirectTimer.current);
    document.querySelector(".create-card form")?.reset();
  }, []);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    try {
      await API.post("/complaints", formData);
      notify("Complaint submitted successfully.", "success");
      setFormData(emptyForm);
      form.reset();
      redirectTimer.current = window.setTimeout(() => navigate("/complaints"), 1200);
    } catch (error) {
      notify(error.response?.data?.message || "Unable to submit complaint. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-wrap create-wrap">
      <Link className="back-link" to="/"><ArrowLeft size={17} /> Back to overview</Link>
      <section className="form-card create-card">
        <div className="form-heading"><p className="eyebrow">NEW REPORT</p><h1>Report a campus issue</h1><p>Provide enough detail for the appropriate campus team to act.</p></div>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>Complaint title<input name="title" placeholder="Brief summary of the issue" value={formData.title} onChange={handleChange} maxLength={100} required disabled={loading} /><small className="character-count">{formData.title.length}/100 characters</small></label>
          <label>Description<textarea name="description" rows="5" placeholder="Describe what happened, where it occurred and when" value={formData.description} onChange={handleChange} maxLength={1000} required disabled={loading} /><small className="character-count">{formData.description.length}/1000 characters</small></label>
          <div className="form-two-column">
            <label>Category<select name="category" value={formData.category} onChange={handleChange} disabled={loading} required><option value="" disabled>Select a category</option><option>Electricity</option><option>Water</option><option>Internet</option><option>Cleanliness</option><option>Infrastructure</option><option>Other</option></select></label>
            <label>Location<input name="location" placeholder="Building, floor or room" value={formData.location} onChange={handleChange} maxLength={200} required disabled={loading} /></label>
          </div>
          <button type="submit" className="primary-button submit-wide" disabled={loading}>{loading && <LoaderCircle className="spin" size={19} />}{loading ? "Submitting…" : "Submit complaint"}</button>
        </form>
      </section>
    </main>
  );
}
