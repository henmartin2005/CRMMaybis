const STYLES = {
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  inactive: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
  draft: "bg-ink-100 text-ink-600 ring-1 ring-ink-600/10",
  sent: "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20",
  paid: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  overdue: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
  discovery: "bg-slate-100 text-slate-700 ring-1 ring-slate-600/10",
  design: "bg-violet-50 text-violet-700 ring-1 ring-violet-600/20",
  development: "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20",
  review: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
  launch: "bg-teal-50 text-teal-700 ring-1 ring-teal-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  on_hold: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
};

const LABELS = {
  active: "Activo",
  inactive: "Inactivo",
  draft: "Borrador",
  sent: "Enviada",
  paid: "Pagada",
  overdue: "Vencida",
  discovery: "Descubrimiento",
  design: "Diseño",
  development: "Desarrollo",
  review: "Revisión",
  launch: "Lanzamiento",
  completed: "Completado",
  on_hold: "En pausa",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || "bg-ink-100 text-ink-600 ring-1 ring-ink-600/10";
  const label = LABELS[status] || status;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}
