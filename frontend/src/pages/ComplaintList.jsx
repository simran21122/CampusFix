import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { AlertCircle, ArrowUpRight, LoaderCircle, Plus, Search, ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";

const statusClass = (status) => status === "Resolved" ? "status-resolved" : status === "In Progress" ? "status-progress" : status === "Rejected" ? "status-rejected" : "status-pending";

const complaintOwnerId = (complaint) => {
  if (!complaint?.student) return "";
  return String(typeof complaint.student === "object" ? (complaint.student._id || complaint.student.id || "") : complaint.student);
};

export default function ComplaintList() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const pageSize = 8;
  const { user } = useAuth();
  const { notify } = useNotifications();

  const fetchComplaints = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await API.get("/complaints");
      setComplaints(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load complaints. Please check your server connection.");
      notify("Unable to load complaints. Please check your server connection.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Initial network synchronization is intentionally triggered from the mount effect.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { fetchComplaints(); }, []);

  const filtered = complaints.filter((complaint) => {
    const term = search.toLowerCase();
    return (
      ((complaint.title || "").toLowerCase().includes(term) ||
        (complaint.location || "").toLowerCase().includes(term) ||
        (complaint.category || "").toLowerCase().includes(term) ||
        String(complaint._id || "").toLowerCase().includes(term)) &&
      (category === "All" || complaint.category === category) &&
      (status === "All" || complaint.status === status)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return sortOrder === "oldest" ? dateA - dateB : dateB - dateA;
  });
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageItems = sorted.slice((page - 1) * pageSize, page * pageSize);
  const clearFilters = () => { setSearch(""); setCategory("All"); setStatus("All"); setPage(1); };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/complaints/${deleteTarget._id}`);
      await fetchComplaints();
      notify("Complaint deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      const text = err.response?.data?.message || "Unable to delete complaint.";
      notify(text, "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">{user?.role === "admin" ? "ADMINISTRATION" : "STUDENT WORKSPACE"}</p><h1>{user?.role === "admin" ? "Complaint management" : "My complaints"}</h1><p>Search, filter and review campus issue reports.</p></div>
        {user?.role === "student" && <Link className="primary-button" to="/create-complaint"><Plus size={17} /> Report an issue</Link>}
      </div>

      {error && <div className="inline-error" role="alert"><AlertCircle size={18} /><span>{error}</span><button type="button" className="secondary-button" onClick={fetchComplaints}>Try again</button></div>}
      <section className="filter-panel" aria-label="Complaint filters">
        <div className="search-field"><Search size={18} /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search title, location, category or ID" aria-label="Search complaints" /></div>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by category">
          <option value="All">All categories</option>{["Electricity","Water","Internet","Cleanliness","Infrastructure","Other"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="All">All statuses</option><option>Pending</option><option>In Progress</option><option>Resolved</option><option>Rejected</option>
        </select>
        <select value={sortOrder} onChange={(e) => { setSortOrder(e.target.value); setPage(1); }} aria-label="Sort complaints">
          <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
        </select>
        <button type="button" className="text-button" onClick={clearFilters}>Clear filters</button>
      </section>

      <div className="results-summary"><strong>{loading ? "Loading…" : `${filtered.length} ${filtered.length === 1 ? "complaint" : "complaints"}`}</strong><span>{complaints.length} total</span></div>

      {loading ? <div className="panel state-panel"><LoaderCircle className="spin" size={24} /><p>Loading complaints…</p></div> : filtered.length === 0 ? (
        <section className="panel empty-state"><AlertCircle size={26} /><h2>{complaints.length ? "No matching complaints" : "No complaints submitted"}</h2><p>{complaints.length ? "Adjust your search or filters to see more results." : "New reports will appear here as they are submitted."}</p>{complaints.length === 0 && user?.role === "student" && <Link className="primary-button" to="/create-complaint">Report an issue</Link>}</section>
      ) : (
        <section className="complaint-table panel">
          <div className="complaint-table-head"><span>Complaint</span><span>Category</span><span>Status</span><span>Updated</span><span></span></div>
          {pageItems.map((complaint) => (
            <div className="complaint-table-row" key={complaint._id}>
              <Link className="complaint-table-link" to={`/complaints/${complaint._id}`}>
              <div><strong>{complaint.title}</strong><small>{complaint.location}</small></div>
              <span>{complaint.category}</span>
              <span className={`status-pill ${statusClass(complaint.status)}`}>{complaint.status}</span>
              <time>{(complaint.updatedAt || complaint.createdAt) ? new Date(complaint.updatedAt || complaint.createdAt).toLocaleDateString() : "—"}</time>
              <ArrowUpRight size={18} />
              </Link>
              {user?.role === "student" && complaint.status === "Pending" && complaintOwnerId(complaint) === String(user.id || user._id) && (
                <div className="complaint-row-actions">
                  <Link className="secondary-button compact-button" to={`/complaints/${complaint._id}`} state={{ edit: true }}><Pencil size={15} /> Edit</Link>
                  <button type="button" className="danger-button compact-button" onClick={() => setDeleteTarget(complaint)}><Trash2 size={15} /> Delete</button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
      {!loading && pageCount > 1 && (
        <nav className="pagination" aria-label="Complaint pages">
          <button type="button" className="secondary-button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}><ChevronLeft size={16}/> Previous</button>
          <span>Page {page} of {pageCount}</span>
          <button type="button" className="secondary-button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next <ChevronRight size={16}/></button>
        </nav>
      )}
      {deleteTarget && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null); }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <p className="eyebrow">PLEASE CONFIRM</p>
            <h2 id="delete-title">Delete this complaint?</h2>
            <p>This complaint will be permanently removed. This action cannot be undone.</p>
            <div className="button-row">
              <button type="button" className="secondary-button" onClick={() => setDeleteTarget(null)} disabled={deleting}>Keep complaint</button>
              <button type="button" className="danger-button" onClick={confirmDelete} disabled={deleting}>{deleting ? "Deleting…" : "Yes, delete complaint"}</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
