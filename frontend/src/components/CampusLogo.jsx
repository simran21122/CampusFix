
import { Link } from "react-router-dom";

export default function CampusLogo({
  to = "/",
  compact = false,
  light = false,
  onClick,
}) {
  return (
    <Link
      to={to}
      className={`brand ${light ? "brand-light-mode" : ""}`}
      onClick={onClick}
      aria-label="CampusFix home"
    >
      <img
        src="/campusfix-logo.png"
        alt="CampusFix logo"
        className={`campusfix-logo ${compact ? "compact" : ""}`}
        width="60"
        height="60"
      />
    </Link>
  );
}
