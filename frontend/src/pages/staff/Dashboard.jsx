import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";

export default function Dashboard() {
  const { api, user } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get("/dashboard").then(({ data }) => setSummary(data));
  }, [api]);

  const cards = [
    { label: "Clientes activos", value: summary?.active_companies, icon: "🏢" },
    { label: "Contactos", value: summary?.total_contacts, icon: "👤" },
    { label: "Tareas abiertas", value: summary?.open_tasks, icon: "🗂️" },
    { label: "Facturas pendientes", value: summary?.unpaid_invoices, icon: "💳" },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`Hola, ${user?.full_name?.split(" ")[0] || ""}`} />
      <div className="grid grid-cols-2 gap-4 p-6 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <div className="mb-2 text-xl">{c.icon}</div>
            <p className="text-2xl font-semibold text-ink-900">{c.value ?? "—"}</p>
            <p className="text-sm text-ink-500">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
