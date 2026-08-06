import { useState } from "react";

const COLUMNS = [
  { id: "todo", label: "Por hacer" },
  { id: "in_progress", label: "En progreso" },
  { id: "done", label: "Hecho" },
];

export default function KanbanBoard({ tasks, onMove, onCreate, onToggleVisible, readOnly = false }) {
  const [dragTaskId, setDragTaskId] = useState(null);
  const [addingIn, setAddingIn] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter((t) => t.column === col.id).sort((a, b) => a.position - b.position);
    return acc;
  }, {});

  const handleDrop = (columnId) => {
    if (dragTaskId != null && onMove) onMove(dragTaskId, columnId);
    setDragTaskId(null);
  };

  const submitNew = (columnId) => {
    if (newTitle.trim() && onCreate) onCreate(newTitle.trim(), columnId);
    setNewTitle("");
    setAddingIn(null);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => (
        <div
          key={col.id}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDrop(col.id)}
          className="flex flex-col rounded-xl2 bg-ink-700/[0.04] p-3"
        >
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              {col.label} <span className="text-ink-400">{grouped[col.id].length}</span>
            </p>
            {!readOnly && (
              <button
                className="text-ink-400 hover:text-ink-700"
                onClick={() => setAddingIn(addingIn === col.id ? null : col.id)}
              >
                +
              </button>
            )}
          </div>

          <div className="space-y-2">
            {grouped[col.id].map((task) => (
              <div
                key={task.id}
                draggable={!readOnly}
                onDragStart={() => setDragTaskId(task.id)}
                className={`card p-3 ${!readOnly ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                <p className="text-sm font-medium text-ink-900">{task.title}</p>
                {task.description && <p className="mt-1 text-xs text-ink-500">{task.description}</p>}
                <div className="mt-2 flex items-center justify-between">
                  {task.assignee_name ? (
                    <span className="text-xs text-ink-500">{task.assignee_name}</span>
                  ) : (
                    <span className="text-xs text-ink-300">Sin asignar</span>
                  )}
                  {onToggleVisible && (
                    <button
                      onClick={() => onToggleVisible(task)}
                      title={task.visible_to_client ? "Visible para el cliente" : "Oculto para el cliente"}
                      className={`text-xs ${task.visible_to_client ? "text-brand-600" : "text-ink-300"}`}
                    >
                      {task.visible_to_client ? "👁 Cliente" : "🙈 Interno"}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {addingIn === col.id && (
              <div className="card p-2">
                <input
                  autoFocus
                  className="w-full rounded-md border border-ink-700/20 px-2 py-1 text-sm outline-none focus:border-brand-500"
                  placeholder="Título de la tarea…"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitNew(col.id)}
                  onBlur={() => submitNew(col.id)}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
