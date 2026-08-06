import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import FilePanel from "../../components/FilePanel";

export default function PortalFiles() {
  const { api, user } = useAuth();
  return (
    <div>
      <PageHeader title="Archivos" subtitle="Sube fotos y documentos para tu proyecto" />
      <div className="p-6">
        <FilePanel api={api} companyId={user.company_id} currentUser={user} />
      </div>
    </div>
  );
}
