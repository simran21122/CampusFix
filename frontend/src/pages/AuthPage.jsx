import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import CampusLogo from "../components/CampusLogo";

export default function AuthPage({ mode = "login" }) {
  const [params] = useSearchParams();
  const adminMode = params.get("role") === "admin";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const { signIn, register } = useAuth();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const formContext = isRegister ? "registration" : adminMode ? "administrator-login" : "student-login";

  useEffect(() => () => {
    document.getElementById(`${formContext}-form`)?.reset();
  }, [formContext]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      isRegister
        ? await register({ name, email, password })
        : await signIn({ email, password, role: adminMode ? "admin" : "student" });
      setName("");
      setEmail("");
      setPassword("");
      setPasswordVisible(false);
      notify(isRegister ? "Registration successful. Opening your workspace…" : "Login successful. Opening your workspace…", "success");
      window.setTimeout(() => navigate("/"), 250);
    } catch (err) {
      const message = err.response?.data?.message || "We couldn't complete your request. Please check your details and try again.";
      notify(message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <CampusLogo to="/" light />
        <p className="eyebrow">CAMPUS OPERATIONS</p>
        <h1>Better campuses start with being heard.</h1>
        <p>Report issues, follow progress and help keep campus services accountable.</p>
        <div className="aside-note"><ShieldCheck size={19} /> Secure institutional workspace</div>
      </section>

      <section className="auth-panel">
        <div className="auth-top">
          <span className="eyebrow">{adminMode ? "ADMINISTRATOR ACCESS" : "CAMPUSFIX ACCOUNT"}</span>
          <Link to="/">Back to home</Link>
        </div>

        <div className="auth-form-wrap">
          {/* <p className="eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</p> */}
          <h2>{isRegister ? "Create your student account" : adminMode ? "Administrator Sign in" : "Sign in to CampusFix"}</h2>
          <p className="muted">{isRegister ? "Use your campus email to get started." : "Enter your account details to continue."}</p>

          <form id={`${formContext}-form`} name={`${formContext}-form`} onSubmit={submit} className="auth-form" autoComplete="off">
            {isRegister && (
              <label>Full name
                <input id="registration-name" name="registrationName" type="text" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Your full name" autoComplete="name" />
              </label>
            )}
            <label>Email address
              <input id={`${formContext}-email`} name={`${formContext}Email`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="name@college.edu" autoComplete={isRegister ? "email" : "off"} />
            </label>
            <div className="auth-field password-field-group">
              <label htmlFor={`${formContext}-password`}>Password</label>
              <span className="password-field">
                <input id={`${formContext}-password`} name={`${formContext}Password`} type={passwordVisible ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isRegister ? 8 : 1} placeholder={isRegister ? "At least 8 characters" : "Your password"} autoComplete={isRegister ? "new-password" : "off"} />
                <button
                  type="button"
                  className="password-toggle"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setPasswordVisible((visible) => !visible);
                  }}
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  aria-pressed={passwordVisible}
                  title={passwordVisible ? "Hide password" : "Show password"}
                >
                  {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </span>
            </div>
            {isRegister && password.length > 0 && (
              <div className="password-strength" aria-live="polite">
                <span className={password.length >= 8 ? "strength-good" : ""}></span>
                <span className={/[A-Z]/.test(password) && /[a-z]/.test(password) ? "strength-good" : ""}></span>
                <span className={/\d/.test(password) ? "strength-good" : ""}></span>
                <small>{password.length < 8 ? "Use at least 8 characters" : "Password length looks good"}</small>
              </div>
            )}
            <button type="submit" className="primary-button auth-submit" disabled={busy}>
              {busy ? (isRegister ? "Creating account…" : "Signing in…") : (isRegister ? "Create account" : "Sign in")}
              {!busy && <ArrowRight size={19} />}
            </button>
          </form>

          {!adminMode && (
            <>
              <p className="auth-switch">{isRegister ? "Already registered?" : "New to CampusFix?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
              <div className="auth-role-divider"><span>OTHER ACCOUNT ACCESS</span></div>
              <Link to="/login?role=admin" className="admin-access-link"><ShieldCheck size={18} /> Administrator Sign in <ArrowRight size={16} /></Link>
            </>
          )}
          {adminMode && <Link to="/login" className="admin-access-link student-access-link"><ShieldCheck size={18} /> Return to Student Sign in <ArrowRight size={16} /></Link>}
        </div>
        <p className="auth-foot">CampusFix · Campus issue management</p>
      </section>
    </main>
  );
}
