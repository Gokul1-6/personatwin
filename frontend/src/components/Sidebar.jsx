import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageCircle,
  Clock,
  BarChart3,
  CircleUserRound,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";

const LINKS = [
  { to: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/chat", label: "Chat", Icon: MessageCircle },
  { to: "/memory", label: "Memory Timeline", Icon: Clock },
  { to: "/analytics", label: "Analytics", Icon: BarChart3 },
  { to: "/profile", label: "Profile", Icon: CircleUserRound },
  { to: "/settings", label: "Settings", Icon: SettingsIcon },
];

export default function Sidebar({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col border-r border-border bg-surface/60 backdrop-blur-sm">
      <div
        className="px-5 py-5 flex items-center gap-2.5 cursor-pointer group"
        onClick={() => navigate("/dashboard")}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet to-cyan flex items-center justify-center font-display font-bold text-base shadow-glowSm group-hover:shadow-glow transition-shadow duration-300">
          P
        </div>
        <span className="font-display font-semibold tracking-tight">PersonaTwin</span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? "bg-violet/15 text-violet border border-violet/30 translate-x-0.5"
                  : "text-muted border border-transparent hover:text-ink hover:bg-surface2 hover:translate-x-0.5"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-[-13px] top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-gradient-to-b from-violet to-cyan" />
                )}
                <Icon size={16} strokeWidth={2} className="shrink-0" />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-surface2 flex items-center justify-center text-xs font-mono border border-border">
            {(user?.name || "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm truncate">{user?.name || "Demo User"}</p>
            <p className="text-xs text-muted truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="btn-press w-full flex items-center justify-center gap-1.5 text-xs text-muted hover:text-red-400 hover:border-red-400/30 border border-border rounded-lg py-2 transition-colors"
        >
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
