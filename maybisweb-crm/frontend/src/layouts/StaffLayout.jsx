import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/crm", label: "CRM", icon: "👥" },
  { to: "/tasks", label: "Tareas", icon: "🗂️" },
  { to: "/files", label: "Archivos", icon: "📁" },
  { to: "/messages", label: "Mensajes", icon: "💬" },
  { to: "/invoices", label: "Cobros", icon: "💳" },
];

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-surface">
      <aside className="flex w-60 shrink-0 flex-col bg-ink-950 text-ink-300">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500 text-sm font-bold text-white">
            M
          </div>
          <span className="text-sm font-semibold text-white">MaybiswebDesigns</span>
        </div>

        <nav className="mt-2 flex-1 space-y-0.5 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-ink-400 hover:bg-white/5 hover:text-ink-200"
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-2 py-3">
          <a
            href="/portal/login"
            target="_blank"
            rel="noreferrer"
            className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-400 hover:bg-white/5 hover:text-ink-200"
          >
            <span className="text-base">↗</span>
            Ver portal de cliente
          </a>
          <div className="flex items-center gap-2 px-1 py-2">
            <Avatar name={user?.full_name} size={28} color="#3D5AFE" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">{user?.full_name}</p>
              <p className="truncate text-[11px] text-ink-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="rounded-md p-1.5 text-ink-500 hover:bg-white/5 hover:text-white"
            >
              ⏻
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
