import { LuClock3, LuCloudLightning, LuDownload, LuLogOut } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import "./TopNav.css";

export default function TopNav() {
  const { user, logout } = useAuth();
  const now = new Intl.DateTimeFormat("en-AU", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  }).format(new Date());

  return (
    <header className="topnav">
      <div className="topnav-title">
        <h1>Dispatcher Console</h1>
        <span>Live coordination for Box Hill Towing</span>
      </div>
      <div className="topnav-actions">
        <div className="topnav-pill"><LuClock3 aria-hidden /> {now}</div>
        <div className="topnav-pill"><LuCloudLightning aria-hidden /> Sync: Online</div>
        {user ? (
          <div className="topnav-pill topnav-user">
            <span>{user.name}</span>
            <span className="role">{user.role}</span>
          </div>
        ) : null}
        <button className="topnav-button" type="button">
          <LuDownload aria-hidden /> Export manifest
        </button>
        <button className="topnav-button secondary" type="button" onClick={logout}>
          <LuLogOut aria-hidden /> Sign out
        </button>
      </div>
    </header>
  );
}
