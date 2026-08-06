import { useCallback, useEffect, useRef, useState } from "react";

export default function ChatPanel({ api, companyId, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const load = useCallback(async () => {
    const { data } = await api.get("/messages", { params: { company_id: companyId } });
    setMessages(data);
  }, [api, companyId]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 4000); // polling simple; se puede migrar a websockets después
    return () => clearInterval(interval);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await api.post("/messages", { company_id: companyId, body: body.trim() });
      setBody("");
      await load();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[520px] flex-col rounded-xl2 border border-ink-700/10 bg-white">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-center text-sm text-ink-400">Aún no hay mensajes. Escribe el primero 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_role === currentUser?.role;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                mine ? "bg-ink-900 text-white" : "bg-surface text-ink-900"
              }`}>
                {!mine && <p className="mb-0.5 text-xs font-semibold text-ink-500">{m.sender_name}</p>}
                <p>{m.body}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-white/50" : "text-ink-400"}`}>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="flex items-center gap-2 border-t border-ink-700/10 p-3">
        <input
          className="input-field"
          placeholder="Escribe un mensaje…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={sending}>
          Enviar
        </button>
      </form>
    </div>
  );
}
