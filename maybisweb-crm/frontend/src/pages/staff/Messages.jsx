import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import ChatPanel from "../../components/ChatPanel";
import EmptyState from "../../components/EmptyState";

export default function Messages() {
  const { api, user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState("");

  useEffect(() => {
    api.get("/companies").then(({ data }) => {
      setCompanies(data);
      if (data.length) setCompanyId(String(data[0].id));
    });
  }, [api]);

  return (
    <div>
      <PageHeader
        title="Mensajes"
        subtitle="Conversación con cada cliente"
        actions={
          <select className="input-field w-56" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        }
      />
      <div className="p-6">
        {!companyId ? (
          <EmptyState icon="🏢" title="Crea una empresa primero" />
        ) : (
          <ChatPanel api={api} companyId={Number(companyId)} currentUser={user} />
        )}
      </div>
    </div>
  );
}
