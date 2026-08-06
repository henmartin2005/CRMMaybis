import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Avatar from "../../components/Avatar";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";

export default function CRM() {
  const { api } = useAuth();
  const [tab, setTab] = useState("companies");
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const [c1, c2] = await Promise.all([api.get("/companies"), api.get("/contacts")]);
    setCompanies(c1.data);
    setContacts(c2.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader
        title="CRM"
        subtitle="Empresas cliente y sus contactos"
        actions={
          <>
            <button className="btn-secondary" onClick={() => setContactModalOpen(true)}>
              + Contacto
            </button>
            <button className="btn-primary" onClick={() => setCompanyModalOpen(true)}>
              + Empresa
            </button>
          </>
        }
      />

      <div className="border-b border-ink-700/10 bg-white px-6">
        <div className="flex gap-5">
          {[
            { id: "companies", label: "Empresas" },
            { id: "contacts", label: "Contactos" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`border-b-2 px-1 py-3 text-sm font-medium transition ${
                tab === t.id
                  ? "border-ink-900 text-ink-900"
                  : "border-transparent text-ink-400 hover:text-ink-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <p className="text-sm text-ink-500">Cargando…</p>
        ) : tab === "companies" ? (
          companies.length === 0 ? (
            <EmptyState
              icon="🏢"
              title="Aún no hay empresas"
              description="Crea tu primer cliente para empezar a organizar proyectos, archivos y mensajes."
              action={
                <button className="btn-primary" onClick={() => setCompanyModalOpen(true)}>
                  + Nueva empresa
                </button>
              }
            />
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface text-left text-xs uppercase tracking-wide text-ink-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Empresa</th>
                    <th className="px-4 py-2.5 font-medium">Contactos</th>
                    <th className="px-4 py-2.5 font-medium">Etapa del proyecto</th>
                    <th className="px-4 py-2.5 font-medium">Estado</th>
                    <th className="px-4 py-2.5 font-medium">Creada</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => (
                    <tr key={c.id} className="border-t border-ink-700/5 hover:bg-surface">
                      <td className="px-4 py-3">
                        <Link to={`/crm/companies/${c.id}`} className="flex items-center gap-2.5">
                          <Avatar name={c.name} color={c.logo_color} size={28} />
                          <span className="font-medium text-ink-900">{c.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-ink-600">{c.contacts_count}</td>
                      <td className="px-4 py-3">
                        {c.active_project_stage ? <StatusBadge status={c.active_project_stage} /> : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3 text-ink-500">
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : contacts.length === 0 ? (
          <EmptyState icon="👤" title="Aún no hay contactos" description="Agrega contactos a tus empresas." />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Nombre</th>
                  <th className="px-4 py-2.5 font-medium">Empresa</th>
                  <th className="px-4 py-2.5 font-medium">Portal</th>
                  <th className="px-4 py-2.5 font-medium">Estado</th>
                  <th className="px-4 py-2.5 font-medium">Creado</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id} className="border-t border-ink-700/5 hover:bg-surface">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={`${c.first_name} ${c.last_name}`} size={28} />
                        <div>
                          <p className="font-medium text-ink-900">
                            {c.first_name} {c.last_name}
                          </p>
                          <p className="text-xs text-ink-500">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/crm/companies/${c.company_id}`} className="text-brand-600 hover:underline">
                        {c.company_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {c.has_portal_access ? (
                        <span className="text-emerald-600">✓ Con acceso</span>
                      ) : (
                        <span className="text-ink-400">Sin acceso</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-ink-500">{new Date(c.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CompanyFormModal
        open={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        onCreated={load}
        api={api}
      />
      <ContactFormModal
        open={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        onCreated={load}
        api={api}
        companies={companies}
      />
    </div>
  );
}

function CompanyFormModal({ open, onClose, onCreated, api }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data: newCompany } = await api.post("/companies", { name, website: website || null });
      // Toda empresa nace con un proyecto por defecto para que el portal del cliente
      // tenga algo que mostrar desde el primer momento.
      await api.post("/projects", { company_id: newCompany.id, name: "Proyecto principal" });
      setName("");
      setWebsite("");
      onClose();
      onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nueva empresa">
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Nombre</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Sitio web (opcional)</label>
          <input className="input-field" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Creando…" : "Crear empresa"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ContactFormModal({ open, onClose, onCreated, api, companies }) {
  const [form, setForm] = useState({
    company_id: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    grant_portal_access: false,
    portal_password: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/contacts", { ...form, company_id: Number(form.company_id) });
      setForm({ company_id: "", first_name: "", last_name: "", email: "", phone: "", grant_portal_access: false, portal_password: "" });
      onClose();
      onCreated();
    } catch (err) {
      setError(err?.response?.data?.detail || "No se pudo crear el contacto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nuevo contacto">
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Empresa</label>
          <select
            className="input-field"
            value={form.company_id}
            onChange={(e) => setForm({ ...form, company_id: e.target.value })}
            required
          >
            <option value="">Selecciona…</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">Nombre</label>
            <input className="input-field" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">Apellido</label>
            <input className="input-field" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Email</label>
          <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Teléfono (opcional)</label>
          <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 pt-1 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={form.grant_portal_access}
            onChange={(e) => setForm({ ...form, grant_portal_access: e.target.checked })}
          />
          Dar acceso al portal de cliente
        </label>
        {form.grant_portal_access && (
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-600">Contraseña del portal</label>
            <input
              type="text"
              className="input-field"
              value={form.portal_password}
              onChange={(e) => setForm({ ...form, portal_password: e.target.value })}
              placeholder="Se la compartes tú al cliente"
              required
            />
          </div>
        )}
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Creando…" : "Crear contacto"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
