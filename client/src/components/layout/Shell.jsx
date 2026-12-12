import {
  LayoutDashboard,
  ScanLine,
  History,
  GraduationCap,
  UserRound,
  Users,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import { useAuth } from "../../context/Auth";
import api from "../../services/api";
import { Logo, Avatar } from "../ui/Common";
export default function Shell() {
  const { admin, user, setUser } = useAuth(),
    [open, set] = useState(false);
  const loc = useLocation();
  const links = admin
    ? [
        [LayoutDashboard, "Overview", "/admin"],
        [Users, "User management", "/admin/users"],
        [History, "Scan management", "/admin/scans"],
      ]
    : [
        [LayoutDashboard, "Dashboard", "/dashboard"],
        [ScanLine, "URL scanner", "/scanner"],
        [History, "Scan history", "/history"],
        [GraduationCap, "Awareness centre", "/awareness"],
      ];
  links.push([UserRound, "My profile", admin ? "/admin/profile" : "/profile"]);
  return (
    <div className="shell">
      <aside className={open ? "open" : ""}>
        <div className="row">
          <Logo />
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav>
          <small>{admin ? "Administration" : "Your workspace"}</small>
          {links.map(([Icon, label, path]) => (
            <NavLink
              key={path}
              end={path === "/admin"}
              to={path}
              onClick={() => set(false)}
            >
              <Icon />
              {label}
            </NavLink>
          ))}
          <div className="mt-auto flex items-center gap-3">
            <Avatar user={user} />
            <b className="truncate">{user.name}</b>
          </div>
          <button
            onClick={() =>
              api
                .post("/auth/logout")
                .then(() => setUser(null))
                .catch(() => {})
            }
          >
            <LogOut />
            Log out
          </button>
        </nav>
      </aside>
      <motion.main
        key={loc.pathname}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="stack"
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
