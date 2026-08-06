import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Avatar from "../../components/Avatar";
import KanbanBoard from "../../components/KanbanBoard";
import FilePanel from "../../components/FilePanel";
import ChatPanel from "../../components/ChatPanel";

const STAGES = ["discovery", "design", "development", "review", "launch", "completed", "on_hold"];
const TABS = [
  { id: "overview", label: "Resumen" },
  { id: "tasks", label: "Tareas" },
  { id: "files", label: "Archivos" },
  { id: "messages", label: "Mensajes" },
  { id: "invoices", label: "Cobros" },
  { id: "portal", label: "Portal" },
];

export default function CompanyDetail() {
  const { id } = useParams();
  const companyId = Number(id);
  const { api, user } = useAuth();
  const [tab, setTab] = useState("overview");
  const [company, setCompany] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [projects, setProjects] = useState([]);

  const load = useCallback(async () => {
    const [c, contactsRes, projectsRes] = await Promise.all([
      api.get(`/companies/${companyId}`),
      api.get("/contacts", { params: { company_id: companyId } }),
      api.get("/projects", { params: { company_id: companyId } }),
    ]);
    setCompany(c.data);
    setContacts(contactsRes.data);
    setProjects(projectsRes.data);
  }, [api, companyId]);

  useEffect(() => {
    load();
  }, [load]);

  if (!company) return <div className="p-6 text-sm text-ink-500">Cargando…</div>;

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            <Link to="/crm" className="text-ink-400 hover:text-ink-700">
              CRM
            </Link>
            <span className="text-ink-300">/</span>
            {company.name}
          </span>
        }
        actions={<StatusBadge status={company.status} />}
      />

      <div className="border-b border-ink-700/10 bg-white px-6">
        <div className="flex gap-5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border-b-2 px-1 py-3 text-sm font-medium transition ${
                tab === t.id ? "border-ink-900 text-ink-900" : "border-transparent text-ink-400 hover:text-ink-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {tab === "overview" && (
          <OverviewTab api={api} companyId={companyId} contacts={contacts} projects={projects} onChange={load} />
        )}
        {tab === "tasks" && <TasksTab api={api} companyId={companyId} projects={projects} />}
        {tab === "files" && <FilePanel api={api} companyId={companyId} currentUser={user} />}
        {tab === "messages" && <ChatPanel api={api} companyId={companyId} currentUser={user} />}
        {tab === "invoices" && <InvoicesTab api={api} companyId={companyId} />}
        {tab === "portal" && <PortalTab api={api} companyId={companyId} />}
      </div>
    </div>
  );
}

function OverviewTab({ api, companyId, contacts, projects, onChange }) {
  const project = projects[0];

  const updateProject = async (fields) => {
    if (!project) return;
    await api.patch(`/projects/${project.id}`, fields);
    onChange();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="card p-5 lg:col-span-2">
        <h3 className="mb-3 text-sm font-semibold text-ink-900">Estado del proyecto</h3>
        {project ? (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-600">Etapa</label>
              <select
                className="input-field max-w-xs"
                value={project.stage}
                onChange={(e) => updateProject({ stage: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-medium text-ink-600">
                <span>Progreso</span>
                <span>{project.progress_percent}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={project.progress_percent}
                onChange={(e) => updateProject({ progress_percent: Number(e.target.value) })}
                className="w-full"
              />
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-ink-700/10">
                <div className="h-full bg-brand-500" style={{ width: `${project.progress_percent}%` }} />
              </div>
            </div>
            <p className="text-xs text-ink-500">
              Esto es exactamente lo que tu cliente ve en su portal, en tiempo real.
            </p>
          </div>
        ) : (
          <p className="text-sm text-ink-500">Esta empresa todavía no tiene un proyecto creado.</p>
        )}
      </div>

      <div className="card p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink-900">Contactos</h3>
        <div className="space-y-3">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center gap-2.5">
              <Avatar name={`${c.first_name} ${c.last_name}`} size={30} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink-900">
                  {c.first_name} {c.last_name}
                </p>
                <p className="truncate text-xs text-ink-500">{c.email}</p>
              </div>
              {c.has_portal_access && <span className="ml-auto text-xs text-emerald-600">✓</span>}
            </div>
          ))}
          {contacts.length === 0 && <p className="text-sm text-ink-400">Sin contactos aún.</p>}
        </div>
      </div>
    </div>
  );
}

function TasksTab({ api, companyId, projects }) {
  const [tasks, setTasks] = useState([]);
  const project = projects[0];

  const load = useCallback(async () => {
    const { data } = await api.get("/tasks", { params: { company_id: companyId } });
    setTasks(data);
  }, [api, companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMove = async (taskId, column) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, column } : t)));
    await api.patch(`/tasks/${taskId}`, { column });
    load();
  };

  const handleCreate = async (title, column) => {
    if (!project) return;
    await api.post("/tasks", { project_id: project.id, title, column });
    load();
  };

  const handleToggleVisible = async (task) => {
    await api.patch(`/tasks/${task.id}`, { visible_to_client: !task.visible_to_client });
    load();
  };

  if (!project) return <p className="text-sm text-ink-500">Crea un proyecto para esta empresa antes de agregar tareas.</p>;

  return <KanbanBoard tasks={tasks} onMove={handleMove} onCreate={handleCreate} onToggleVisible={handleToggleVisible} />;
}

function InvoicesTab({ api, companyId }) {
  const [invoices, setInvoices] = useState([]);

  const load = useCallback(async () => {
    const { data } = await api.get("/invoices", { params: { company_id: companyId } });
    setInvoices(data);
  }, [api, companyId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-surface text-left text-xs uppercase tracking-wide text-ink-500">
          <tr>
            <th className="px-4 py-2.5 font-medium">Número</th>
            <th className="px-4 py-2.5 font-medium">Total</th>
            <th className="px-4 py-2.5 font-medium">Estado</th>
            <th className="px-4 py-2.5 font-medium">Vence</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((i) => (
            <tr key={i.id} className="border-t border-ink-700/5">
              <td className="px-4 py-3 font-medium text-ink-900">{i.number}</td>
              <td className="px-4 py-3">${i.total.toFixed(2)}</td>
              <td className="px-4 py-3">
                <StatusBadge status={i.status} />
              </td>
              <td className="px-4 py-3 text-ink-500">{i.due_date ? new Date(i.due_date).toLocaleDateString() : "—"}</td>
            </tr>
          ))}
          {invoices.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-ink-400">
                Sin facturas todavía. Créalas desde la sección Cobros.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function PortalTab({ api, companyId }) {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/portal/customization", { params: { company_id: companyId } }).then(({ data }) => setForm(data));
  }, [api, companyId]);

  if (!form) return <p className="text-sm text-ink-500">Cargando…</p>;

  const save = async (e) => {
    e.preventDefault();
    await api.patch("/portal/customization", {
      welcome_title: form.welcome_title,
      welcome_body: form.welcome_body,
      banner_color: form.banner_color,
      background_color: form.background_color,
    }, { params: { company_id: companyId } });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={save} className="card max-w-2xl space-y-4 p-5">
      <div>
        <label className="mb-1 block text-xs font-medium text-ink-600">
          Título de bienvenida <span className="text-ink-400">(usa {"{{contact.firstName}}"})</span>
        </label>
        <input
          className="input-field"
          value={form.welcome_title}
          onChange={(e) => setForm({ ...form, welcome_title: e.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-ink-600">Mensaje de bienvenida</label>
        <textarea
          className="input-field"
          rows={3}
          value={form.welcome_body}
          onChange={(e) => setForm({ ...form, welcome_body: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Color del banner</label>
          <input
            type="color"
            className="h-10 w-full rounded-lg border border-ink-700/20"
            value={form.banner_color}
            onChange={(e) => setForm({ ...form, banner_color: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Color de fondo</label>
          <input
            type="color"
            className="h-10 w-full rounded-lg border border-ink-700/20"
            value={form.background_color}
            onChange={(e) => setForm({ ...form, background_color: e.target.value })}
          />
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button type="submit" className="btn-primary">
          Guardar cambios
        </button>
        {saved && <span className="text-sm text-emerald-600">Guardado ✓</span>}
      </div>
    </form>
  );
}
