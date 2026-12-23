import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { AlertCircle, ArrowLeft, LoaderCircle, Pencil, Trash2 } from "lucide-react";

const statusClass = (status) => status === "Resolved" ? "status-resolved" : status === "In Progress" ? "status-progress" : status === "Rejected" ? "status-rejected" : "status-pending";

const complaintOwnerId = (complaint) => {
  if (!complaint?.student) return "";
  return String(typeof complaint.student === "object" ? (complaint.student._id || complaint.student.id || "") : complaint.student);
};

export default function ComplaintDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useNotifications();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [staff, setStaff] = useState([]);
  const [formData, setFormData] = useState({ title: "", description: "", category: "", location: "" });
  const [management, setManagement] = useState({ status: "Pending", assignedTo: "", administrativeRemarks: "", resolutionRemarks: "", rejectReason: "" });

  useEffect(() => {
    let ignore = false;
    queueMicrotask(() => {
      if (ignore) return;
      setLoading(true);
      setComplaint(null);
      setFormData({ title: "", description: "", category: "", location: "" });
      setManagement({ status: "Pending", assignedTo: "", administrativeRemarks: "", resolutionRemarks: "", rejectReason: "" });
      setEditing(false);
    });
    API.get(`/complaints/${id}`).then(({ data }) => {
      if (ignore) return;
      const item = data.data;
      setComplaint(item);
      setFormData({ title: item.title, description: item.description, category: item.category, location: item.location });
      setManagement({
        status: item.status || "Pending",
        assignedTo: item.assignedTo?._id || item.assignedTo || "",
        administrativeRemarks: item.administrativeRemarks || "",
        resolutionRemarks: item.resolutionRemarks || "",
        rejectReason: item.rejectReason || "",
      });
      setEditing(user?.role === "student" && item.status === "Pending" && Boolean(location.state?.edit));
    }).catch(() => {
      if (!ignore) notify("Unable to load complaint details.", "error");
    }).finally(() => {
      if (!ignore) setLoading(false);
    });
    return () => { ignore = true; };
  }, [id, location.state?.edit, notify, user?.role]);

  useEffect(() => {
    if (user?.role === "admin") API.get("/complaints/staff/maintenance").then(({ data }) => setStaff(data.data || [])).catch(() => setStaff([]));
  }, [user?.role]);

  const saveEdit = async (event) => {
    event.preventDefault();
    setUpdating(true);
    try {
      await API.put(`/complaints/${id}`, formData);
      const { data } = await API.get(`/complaints/${id}`);
      setComplaint(data.data);
      setFormData({ title: data.data.title, description: data.data.description, category: data.data.category, location: data.data.location });
      setEditing(false); notify("Complaint details updated successfully.", "success");
    } catch (err) { notify(err.response?.data?.message || "Failed to update complaint.", "error"); }
    finally { setUpdating(false); }
  };

  const saveManagement = async (event) => {
    event.preventDefault();
    setUpdating(true);
    try {
      const payload = { ...management, assignedTo: management.assignedTo || "" };
      const { data } = await API.put(`/complaints/${id}`, payload);
      setComplaint(data.data);
      const text = management.status === "Rejected" ? "Complaint rejected successfully." : "Complaint management details updated successfully.";
      notify(text, management.status === "Rejected" ? "warning" : "success");
    } catch (err) { notify(err.response?.data?.message || "Failed to update complaint management.", "error"); }
    finally { setUpdating(false); }
  };

  const deleteComplaint = async () => {
    setDeleting(true);
    try {
      await API.delete(`/complaints/${id}`);
      setConfirmDelete(false);
      notify("Complaint deleted successfully.", "success");
      navigate("/complaints", { replace: true, state: { notice: "Complaint deleted successfully." } });
    } catch (err) {
      notify(err.response?.data?.message || "Unable to delete complaint.", "error");
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <main className="page-wrap"><div className="panel state-panel"><LoaderCircle className="spin" size={24} /><p>Loading complaint…</p></div></main>;
  if (!complaint) return <main className="page-wrap"><div className="panel empty-state"><AlertCircle size={26} /><h2>Complaint unavailable</h2><p>Complaint not found.</p><Link className="secondary-button" to="/complaints">Back to complaints</Link></div></main>;
  const canManageOwnedPendingComplaint =
    user?.role === "student" &&
    complaint.status === "Pending" &&
    complaintOwnerId(complaint) === String(user.id || user._id);

  return (
    <main className="page-wrap detail-wrap">
      <Link className="back-link" to="/complaints"><ArrowLeft size={17} /> Back to complaints</Link>
      <section className="detail-panel panel">
        <div className="detail-heading"><div><p className="eyebrow">COMPLAINT DETAILS</p><h1>{complaint.title}</h1></div><span className={`status-pill ${statusClass(complaint.status)}`}>{complaint.status}</span></div>
        {editing ? (
          <form className="detail-edit form-grid" onSubmit={saveEdit}>
            <label>Title<input name="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required /></label>
            <label>Description<textarea name="description" rows="5" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required /></label>
            <label>Category<select name="category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>{["Electricity","Water","Internet","Cleanliness","Infrastructure","Other"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Location<input name="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required /></label>
            <div className="button-row"><button type="submit" className="primary-button" disabled={updating}>{updating ? "Saving…" : "Save changes"}</button><button type="button" className="secondary-button" onClick={() => { setFormData({ title: complaint.title, description: complaint.description, category: complaint.category, location: complaint.location }); setEditing(false); }}>Cancel</button></div>
          </form>
        ) : (
          <div className="detail-grid">
            <div className="detail-main"><h2>Description</h2><p>{complaint.description}</p></div>
            <dl className="detail-meta"><div><dt>Category</dt><dd>{complaint.category}</dd></div><div><dt>Location</dt><dd>{complaint.location}</dd></div><div><dt>Submitted</dt><dd>{complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : "—"}</dd></div><div><dt>Complaint ID</dt><dd className="complaint-id">{complaint._id}</dd></div></dl>
          </div>
        )}
        {user?.role === "admin" && (
          <form className="management-actions admin-management" onSubmit={saveManagement}>
            <div className="management-heading"><h2>Complaint management</h2><p>Update status, assignment and administrative notes.</p></div>
            <label>Status<select value={management.status} onChange={(e) => setManagement({ ...management, status: e.target.value })}><option>Pending</option><option>In Progress</option><option>Resolved</option><option>Rejected</option></select></label>
            <label>Maintenance staff<select value={management.assignedTo} onChange={(e) => setManagement({ ...management, assignedTo: e.target.value })}><option value="">Unassigned</option>{staff.map((person) => <option key={person._id} value={person._id}>{person.name}</option>)}</select></label>
            <label>Administrative remarks<textarea rows="3" value={management.administrativeRemarks} onChange={(e) => setManagement({ ...management, administrativeRemarks: e.target.value })} /></label>
            <label>Resolution remarks<textarea rows="3" value={management.resolutionRemarks} onChange={(e) => setManagement({ ...management, resolutionRemarks: e.target.value })} /></label>
            {management.status === "Rejected" && <label>Rejection reason<textarea rows="3" value={management.rejectReason} onChange={(e) => setManagement({ ...management, rejectReason: e.target.value })} required /></label>}
            <div className="button-row management-buttons"><button type="button" className="danger-button" onClick={() => setManagement({ ...management, status: "Rejected" })}>Reject complaint</button><button type="submit" className="primary-button" disabled={updating}>{updating ? "Saving…" : "Save management details"}</button></div>
          </form>
        )}
        {canManageOwnedPendingComplaint && !editing && (
          <div className="button-row student-complaint-actions">
            <button type="button" className="secondary-button" onClick={() => { setFormData({ title: complaint.title, description: complaint.description, category: complaint.category, location: complaint.location }); setEditing(true); }}><Pencil size={16} /> Edit complaint</button>
            <button type="button" className="danger-button" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Delete complaint</button>
          </div>
        )}
      </section>
      {confirmDelete && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setConfirmDelete(false); }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <p className="eyebrow">PLEASE CONFIRM</p>
            <h2 id="delete-title">Delete this complaint?</h2>
            <p>This complaint will be permanently removed. This action cannot be undone.</p>
            <div className="button-row">
              <button type="button" className="secondary-button" onClick={() => setConfirmDelete(false)} disabled={deleting}>Keep complaint</button>
              <button type="button" className="danger-button" onClick={deleteComplaint} disabled={deleting}>{deleting ? "Deleting…" : "Yes, delete complaint"}</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
