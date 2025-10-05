import { type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { LuLayoutDashboard, LuListCheck, LuSquarePlus, LuMap, LuTruck, LuUsers, LuFileText, LuSettings, LuIdCard, LuSmartphone } from "react-icons/lu";
import { useAuth, type Role } from "../context/AuthContext";
import "./Sidebar.css";

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles: Role[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/", icon: <LuLayoutDashboard />, roles: ["dispatcher", "admin"] },
  { label: "Jobs", path: "/jobs", icon: <LuListCheck />, roles: ["dispatcher", "admin"] },
  { label: "New Job", path: "/jobs/new", icon: <LuSquarePlus />, roles: ["dispatcher", "admin"] },
  { label: "Map", path: "/map", icon: <LuMap />, roles: ["dispatcher", "admin"] },
  { label: "Trucks", path: "/trucks", icon: <LuTruck />, roles: ["dispatcher", "admin"] },
  { label: "Drivers", path: "/drivers", icon: <LuIdCard />, roles: ["dispatcher", "admin"] },
  { label: "Customers", path: "/customers", icon: <LuUsers />, roles: ["dispatcher", "admin"] },
  { label: "Invoices", path: "/invoices", icon: <LuFileText />, roles: ["dispatcher", "admin"] },
  { label: "Settings", path: "/settings", icon: <LuSettings />, roles: ["admin"] },
  { label: "Driver App", path: "/driver", icon: <LuSmartphone />, roles: ["dispatcher", "admin"] },
];

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  const visibleItems = user ? navItems.filter(item => item.roles.includes(user.role)) : [];

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">TowingApp</div>
        <div className="sidebar-tagline">Dispatcher Console</div>
      </div>
      <nav>
        <ul>
          {visibleItems.map(item => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/" && location.pathname.startsWith(item.path));

            return (
              <li key={item.path} className={isActive ? "active" : undefined}>
                <Link to={item.path}>
                  <span aria-hidden>{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="sidebar-footer">Live sync ready - v0.1</div>
    </aside>
  );
}
