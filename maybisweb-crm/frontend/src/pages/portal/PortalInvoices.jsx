import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";

export default function PortalInvoices() {
  const { api } = useAuth();
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get("/invoices").then(({ data }) => setInvoices(data));
  }, [api]);

  return (
    <div>
      <PageHeader title="Facturas" subtitle="Historial de cobros de tu proyecto" />
      <div className="p-6">
        {invoices.length === 0 ? (
          <EmptyState icon="💳" title="Sin facturas todavía" />
        ) : (
          <div className="space-y-3">
            {invoices.map((i) => (
              <div key={i.id} className="card flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-ink-900">{i.number}</p>
                  <p className="text-xs text-ink-500">{i.memo || "Sin nota"}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-ink-900">${i.total.toFixed(2)}</p>
                  <StatusBadge status={i.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
