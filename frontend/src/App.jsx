import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link, Navigate, useLocation } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, ClipboardList, Plus, ShieldCheck } from "lucide-react";
import CampusLogo from "./components/CampusLogo";
import Home from "./pages/Home";
import CreateComplaint from "./pages/CreateComplaint";
import ComplaintList from "./pages/ComplaintList";
import ComplaintDetails from "./pages/ComplaintDetails";
import AuthPage from "./pages/AuthPage";
import { AuthProvider, useAuth } from "./context/AuthContext";

function Guard({ children, roles }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="page-loading">Preparing your workspace…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }}/>;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace/>;
  return children;
}

function LoginRoute() {
  const location = useLocation();
  const { ready, user } = useAuth();
  const role = new URLSearchParams(location.search).get("role") === "admin" ? "admin" : "student";
  if (!ready) return <div className="page-loading">Preparing your workspace…</div>;
  if (user) return <Navigate to="/" replace />;
  return <AuthPage key={`login-${role}`} mode="login" />;
}

function RegisterRoute() {
  const { ready, user } = useAuth();
  if (!ready) return <div className="page-loading">Preparing your workspace…</div>;
  if (user) return <Navigate to="/" replace />;
  return <AuthPage key="register" mode="register" />;
}

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, ready, signOut } = useAuth();
  const location = useLocation();
  const close = () => setMenuOpen(false);
  const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;
  const authSearch = new URLSearchParams(location.search);
  const studentLoginActive = location.pathname === "/login" && authSearch.get("role") !== "admin";
  const adminLoginActive = location.pathname === "/login" && authSearch.get("role") === "admin";
  const registerActive = location.pathname === "/register";
  const isAuthenticationRoute = location.pathname === "/login" || location.pathname === "/register";

  useEffect(() => {
    document.body.classList.toggle("auth-route", isAuthenticationRoute);
    document.documentElement.classList.toggle("auth-route", isAuthenticationRoute);
    return () => {
      document.body.classList.remove("auth-route");
      document.documentElement.classList.remove("auth-route");
    };
  }, [isAuthenticationRoute]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const closeTimer = window.setTimeout(() => setMenuOpen(false), 0);
    return () => window.clearTimeout(closeTimer);
  }, [location.pathname, location.search]);

  return <div className={`app-shell ${isAuthenticationRoute ? "auth-route-shell" : ""}`}>
    <header className="topbar"><div className="topbar-inner">
      <CampusLogo compact onClick={close} />
      <button type="button" className="mobile-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="primary-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav id="primary-navigation" className={`main-nav ${menuOpen ? "is-open" : ""}`}>
        {!ready && <span className="nav-loading" aria-live="polite">Loading…</span>}
        {ready && user && <><NavLink to="/" end className={navClass} onClick={close}><LayoutDashboard size={16}/> Overview</NavLink><NavLink to="/complaints" className={navClass} onClick={close}><ClipboardList size={16}/> {user.role === "admin" ? "All complaints" : "My complaints"}</NavLink>{user.role === "student" && <NavLink to="/create-complaint" className="nav-report" onClick={close}><Plus size={16}/> Report an issue</NavLink>}</>}
        {ready && !user && <>
          <Link to="/login" className={`auth-nav-link ${studentLoginActive ? "active" : ""}`} aria-current={studentLoginActive ? "page" : undefined} onClick={close}>Student sign in</Link>
          <Link to="/register" className={`auth-nav-link ${registerActive ? "active" : ""}`} aria-current={registerActive ? "page" : undefined} onClick={close}>Create account</Link>
          <Link to="/login?role=admin" className={`auth-nav-link admin-nav-link ${adminLoginActive ? "active" : ""}`} aria-current={adminLoginActive ? "page" : undefined} onClick={close}><ShieldCheck size={16}/> Administrator sign in</Link>
        </>}
      </nav>
      {ready && user && <div className="user-menu"><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span className="user-name">{user.name}<small>{user.role === "admin" ? "Administrator" : "Student"}</small></span><button type="button" className="icon-button" title="Sign out" aria-label="Sign out" onClick={() => { close(); signOut(); }}><LogOut size={17}/></button></div>}
    </div></header>
    <Routes>
      <Route path="/" element={<Guard><Home/></Guard>}/>
      <Route path="/create-complaint" element={<Guard roles={["student"]}><CreateComplaint/></Guard>}/>
      <Route path="/complaints" element={<Guard><ComplaintList/></Guard>}/>
      <Route path="/complaints/:id" element={<Guard><ComplaintDetails/></Guard>}/>
      <Route path="/login" element={<LoginRoute/>}/>
      <Route path="/register" element={<RegisterRoute/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
    {!isAuthenticationRoute && <footer className="site-footer"><div><strong>CampusFix</strong><span>Campus issue management</span></div><p>Making campus services more responsive.</p></footer>}
  </div>;
}
export default function App() { return <BrowserRouter><AuthProvider><Shell/></AuthProvider></BrowserRouter>; }
