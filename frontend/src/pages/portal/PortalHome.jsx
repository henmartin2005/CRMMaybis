import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";

function renderTemplate(str, vars) {
  return str.replace(/{{\s*([\w.]+)\s*}}/g, (_, key) => vars[key] ?? "");
}

export default function PortalHome() {
  const { api } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/portal/home").then(({ data }) => setData(data));
  }, [api]);

  if (!data) return <div className="p-6 text-sm text-ink-500">Cargando…</div>;

  const vars = { "contact.firstName": data.contact_first_name, "workspace.brand": "MaybiswebDesigns" };
  const title = renderTemplate(data.customization.welcome_title, vars);
  const body = renderTemplate(data.customization.welcome_body, vars);

  return (
    <div style={{ backgroundColor: data.customization.background_color }} className="min-h-full">
      <div
        className="px-8 py-10 text-white"
        style={{ backgroundColor: data.customization.banner_color }}
      >
        <p className="text-sm text-white/60">{data.company_name}</p>
        <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 max-w-xl text-sm text-white/80">{body}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 p-8 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-ink-900">Estado de tu proyecto</h2>
          {data.projects.length === 0 ? (
            <p className="text-sm text-ink-500">Todavía no hay un proyecto activo.</p>
          ) : (
            data.projects.map((p) => (
              <div key={p.id} className="mb-5 last:mb-0">
                <div className="mb-1 flex items-center justify-between">
                  <p className="font-medium text-ink-900">{p.name}</p>
                  <StatusBadge status={p.stage} />
                </div>
                {p.description && <p className="mb-2 text-sm text-ink-500">{p.description}</p>}
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink-700/10">
                  <div className="h-full bg-brand-500" style={{ width: `${p.progress_percent}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-xs text-ink-500">
                  <span>{p.progress_percent}% completado</span>
                  {p.due_date && <span>Entrega: {new Date(p.due_date).toLocaleDateString()}</span>}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Tareas</p>
            <p className="mt-2 text-2xl font-semibold text-ink-900">{data.open_tasks_count}</p>
            <p className="text-xs text-ink-500">en progreso · {data.completed_tasks_count} completadas</p>
          </div>
          {data.latest_invoice_status && (
            <div className="card p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Última factura</p>
              <div className="mt-2">
                <StatusBadge status={data.latest_invoice_status} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
