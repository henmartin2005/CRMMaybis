import { useCallback, useEffect, useRef, useState } from "react";
import EmptyState from "./EmptyState";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilePanel({ api, companyId, currentUser }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await api.get("/files", { params: { company_id: companyId } });
    setFiles(data);
    setLoading(false);
  }, [api, companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFiles = async (fileList) => {
    setUploading(true);
    try {
      for (const file of fileList) {
        const formData = new FormData();
        formData.append("upload", file);
        await api.post(`/files?company_id=${companyId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      await load();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/files/${id}`);
    load();
  };

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className="mb-4 flex cursor-pointer flex-col items-center justify-center rounded-xl2 border-2 border-dashed border-ink-700/20 bg-white px-6 py-8 text-center hover:border-brand-400"
      >
        <p className="text-2xl">📤</p>
        <p className="mt-2 text-sm font-medium text-ink-800">
          {uploading ? "Subiendo…" : "Arrastra archivos aquí o haz clic para elegir"}
        </p>
        <p className="text-xs text-ink-400">Fotos, PDFs, documentos del proyecto…</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files.length && handleFiles(e.target.files)}
        />
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando…</p>
      ) : files.length === 0 ? (
        <EmptyState icon="📁" title="Sin archivos todavía" description="Los archivos subidos aparecerán aquí." />
      ) : (
        <div className="card divide-y divide-ink-700/5 overflow-hidden">
          {files.map((f) => (
            <div key={f.id} className="flex items-center justify-between px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="text-xl">📄</span>
                <div className="min-w-0">
                  <a
                    href={f.download_url}
                    className="truncate text-sm font-medium text-ink-900 hover:text-brand-600 hover:underline"
                  >
                    {f.original_filename}
                  </a>
                  <p className="text-xs text-ink-500">
                    {formatSize(f.size_bytes)} · Subido por {f.uploaded_by_name}
                    {f.uploaded_by_role === "client" ? " (cliente)" : ""} ·{" "}
                    {new Date(f.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(f.id)}
                className="shrink-0 rounded-md px-2 py-1 text-xs text-ink-400 hover:bg-rose-50 hover:text-rose-600"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
