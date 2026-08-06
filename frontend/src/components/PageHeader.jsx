export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-center justify-between border-b border-ink-700/10 bg-white px-6 py-4">
      <div>
        <h1 className="text-lg font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
