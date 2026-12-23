import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ClipboardList, Clock3, CheckCircle2, CircleAlert } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusClass = (status) => status === "Resolved" ? "status-resolved" : status === "In Progress" ? "status-progress" : "status-pending";
export default function Home() {
  const [complaints,setComplaints]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const {user}=useAuth();
  const fetchComplaints = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/complaints");
      setComplaints(data.data || []);
    } catch {
      setError("We couldn't load your complaint data. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };
  // Fetching here synchronizes the page with the complaints API on mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchComplaints(); }, []);
  const stats=[{label:"Total complaints",value:complaints.length,icon:ClipboardList},{label:"Awaiting action",value:complaints.filter(x=>x.status==="Pending").length,icon:Clock3},{label:"In progress",value:complaints.filter(x=>x.status==="In Progress").length,icon:CircleAlert},{label:"Resolved",value:complaints.filter(x=>x.status==="Resolved").length,icon:CheckCircle2}];
  return <main className="page-wrap">
    <div className="page-heading"><div><p className="eyebrow">{user.role==="admin"?"ADMINISTRATION":"STUDENT WORKSPACE"}</p><h1>Good {new Date().getHours()<12?"morning":new Date().getHours()<18?"afternoon":"evening"}, {user.name.split(" ")[0]}.</h1><p>{user.role==="admin"?"Monitor reports and keep campus services moving.":"Your campus, your voice. Follow the issues you have reported."}</p></div>{user.role==="student"&&<Link className="nav-report" to="/create-complaint">+ Report an issue</Link>}</div>
    {error&&<div className="inline-error" role="alert"><span>{error}</span><button type="button" className="secondary-button" onClick={fetchComplaints}>Try again</button></div>}
    <div className="stat-grid">{stats.map(({label,value,icon:Icon})=><section className="stat-card" key={label}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span className="stat-label">{label}</span><Icon size={17} color="#8190a3"/></div><div className="stat-value">{loading?"—":value}</div><div className="stat-foot">Across your workspace</div></section>)}</div>
    <div className="section-head"><h2>Recent activity</h2><Link to="/complaints" className="nav-link">View all <ArrowUpRight size={15}/></Link></div>
    <section className="panel">{loading?<p className="muted">Loading recent complaints…</p>:complaints.length===0?<div className="empty-state"><ClipboardList size={28}/><h3>No complaints yet</h3><p>New reports will appear here as they are submitted.</p>{user.role==="student"&&<Link to="/create-complaint" className="nav-report">Report your first issue</Link>}</div>:<div className="activity-list">{[...complaints].sort((a,b)=>new Date(b.updatedAt || b.createdAt || 0)-new Date(a.updatedAt || a.createdAt || 0)).slice(0,6).map(item=><Link to={`/complaints/${item._id}`} className="activity-row" key={item._id}><div><div className="activity-title">{item.title}</div><div className="activity-meta">{item.category} · {item.location} · {new Date(item.createdAt).toLocaleDateString()}</div></div><span className={`status-pill ${statusClass(item.status)}`}>{item.status}</span></Link>)}</div>}</section>
  </main>;
}
