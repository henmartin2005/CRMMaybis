import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import ChatPanel from "../../components/ChatPanel";

export default function PortalMessages() {
  const { api, user } = useAuth();
  return (
    <div>
      <PageHeader title="Mensajes" subtitle="Habla directo con el equipo de MaybiswebDesigns" />
      <div className="p-6">
        <ChatPanel api={api} companyId={user.company_id} currentUser={user} />
      </div>
    </div>
  );
}
