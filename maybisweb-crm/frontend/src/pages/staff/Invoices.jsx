import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";

const STATUSES = ["draft", "sent", "paid", "overdue"];

export default function Invoices() {
  const { api } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    const { data: comps } = await api.get("/companies");
    setCompanies(comps);
    const all = await Promise.all(comps.map((c) => api.get("/invoices", { params: { company_id: c.id } })));
    setInvoices(all.flatMap((r) => r.data));
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = async (invoice, status) => {
    await api.patch(`/invoices/${invoice.id}`, { status });
    load();
  };

  return (
    <div>
      <PageHeader
        title="Cobros"
        subtitle="Facturas por cliente"
        actions={
          <button className="btn-primary" onClick={() => setModalOpen(true)}>
            + Crear factura
          </button>
        }
      />
      <div className="p-6">
        {invoices.length === 0 ? (
          <EmptyState
            icon="💳"
            title="Sin facturas todavía"
            description="Crea tu primera factura para empezar a cobrar a tus clientes."
            action={
              <button className="btn-primary" onClick={() => setModalOpen(true)}>
                + Crear factura
              </button>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Número</th>
                  <th className="px-4 py-2.5 font-medium">Cliente</th>
                  <th className="px-4 py-2.5 font-medium">Total</th>
                  <th className="px-4 py-2.5 font-medium">Estado</th>
                  <th className="px-4 py-2.5 font-medium">Vence</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="border-t border-ink-700/5">
                    <td className="px-4 py-3 font-medium text-ink-900">{i.number}</td>
                    <td className="px-4 py-3">{i.company_name}</td>
                    <td className="px-4 py-3">${i.total.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-md border-0 bg-transparent text-xs font-medium focus:ring-1 focus:ring-brand-400"
                        value={i.status}
                        onChange={(e) => updateStatus(i, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-ink-500">
                      {i.due_date ? new Date(i.due_date).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InvoiceModal open={modalOpen} onClose={() => setModalOpen(false)} companies={companies} api={api} onCreated={load} />
    </div>
  );
}

function InvoiceModal({ open, onClose, companies, api, onCreated }) {
  const [companyId, setCompanyId] = useState("");
  const [memo, setMemo] = useState("");
  const [items, setItems] = useState([{ description: "", qty: 1, unit_price: 0 }]);
  const [saving, setSaving] = useState(false);

  const total = items.reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.unit_price || 0), 0);

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/invoices", {
        company_id: Number(companyId),
        memo: memo || null,
        items: items.filter((it) => it.description),
      });
      setCompanyId("");
      setMemo("");
      setItems([{ description: "", qty: 1, unit_price: 0 }]);
      onClose();
      onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear factura" width="max-w-xl">
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Cliente</label>
          <select className="input-field" value={companyId} onChange={(e) => setCompanyId(e.target.value)} required>
            <option value="">Selecciona…</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Ítems</label>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Descripción"
                  value={it.description}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  className="input-field w-16"
                  value={it.qty}
                  onChange={(e) => updateItem(idx, "qty", e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  className="input-field w-24"
                  value={it.unit_price}
                  onChange={(e) => updateItem(idx, "unit_price", e.target.value)}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-2 text-xs font-medium text-brand-600 hover:underline"
            onClick={() => setItems([...items, { description: "", qty: 1, unit_price: 0 }])}
          >
            + Agregar ítem
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-600">Nota (opcional)</label>
          <input className="input-field" value={memo} onChange={(e) => setMemo(e.target.value)} />
        </div>

        <div className="flex items-center justify-between border-t border-ink-700/10 pt-3">
          <p className="text-sm font-semibold text-ink-900">Total: ${total.toFixed(2)}</p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={saving || !companyId}>
              {saving ? "Creando…" : "Crear factura"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
