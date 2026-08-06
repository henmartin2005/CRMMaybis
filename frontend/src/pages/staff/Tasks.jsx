import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/PageHeader";
import KanbanBoard from "../../components/KanbanBoard";
import EmptyState from "../../components/EmptyState";

export default function Tasks() {
  const { api } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState("");
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    api.get("/companies").then(({ data }) => {
      setCompanies(data);
      if (data.length && !companyId) setCompanyId(String(data[0].id));
    });
  }, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(async () => {
    if (!companyId) return;
    const [p, t] = await Promise.all([
      api.get("/projects", { params: { company_id: companyId } }),
      api.get("/tasks", { params: { company_id: companyId } }),
    ]);
    setProjects(p.data);
    setTasks(t.data);
  }, [api, companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const project = projects[0];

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

  return (
    <div>
      <PageHeader
        title="Tareas"
        subtitle="Tablero kanban por cliente"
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
          <EmptyState icon="🏢" title="Crea una empresa primero" description="Ve a CRM para agregar tu primer cliente." />
        ) : !project ? (
          <EmptyState icon="🗂️" title="Sin proyecto" description="Esta empresa aún no tiene un proyecto. Créalo desde CRM → Resumen." />
        ) : (
          <KanbanBoard tasks={tasks} onMove={handleMove} onCreate={handleCreate} onToggleVisible={handleToggleVisible} />
        )}
      </div>
    </div>
  );
}
