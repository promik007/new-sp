import { useState } from "react";
import { PageCtx } from "../lib/ctx";
import { Native, VIBER, WHATSAPP, isApp } from "../lib/native";
import { Card, Input } from "./ui";

export default function AutoSend({ app, text, ctx }: { app: "viber" | "whatsapp"; text: string; ctx: PageCtx }) {
  const key = `auto.${app}`;
  const [chats, setChats] = useState<string[]>(() => JSON.parse(localStorage.getItem(key) || "[]"));
  const [name, setName] = useState("");
  const [found, setFound] = useState<string[]>([]);
  if (!isApp) return null;
  const label = app === "viber" ? "Viber" : "WhatsApp";
  const save = (list: string[]) => {
    setChats(list);
    localStorage.setItem(key, JSON.stringify(list));
  };
  const add = (n: string) => {
    if (n.trim() && !chats.includes(n.trim())) save([...chats, n.trim()]);
    setName("");
    setFound([]);
  };
  const load = async () => {
    try {
      setFound((await Native.appContacts({ app })).names);
    } catch {
      ctx.flash("Contacts permission denied");
    }
  };
  const btn = "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium";

  return (
    <Card title={`⚡ ${label} auto send`}>
      <div className="space-y-2">
        {chats.map((c) => (
          <div key={c} className="flex gap-2">
            <button
              className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
              onClick={() => ctx.share(app === "viber" ? VIBER : WHATSAPP, text, label, "", c)}
            >
              Send to {c}
            </button>
            <button className={btn} aria-label={`Delete ${c}`} onClick={() => save(chats.filter((x) => x !== c))}>✕</button>
          </div>
        ))}
        <Input placeholder="Exact group or contact name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex gap-2">
          <button className={btn} onClick={() => add(name)}>Add</button>
          <button className={btn} onClick={load}>📇 {label} contacts</button>
        </div>
        {found.length > 0 && (
          <ul className="max-h-56 overflow-auto rounded-lg border border-slate-200 text-sm">
            {found.filter((n) => n.toLowerCase().includes(name.toLowerCase())).map((n) => (
              <li key={n}>
                <button className="w-full px-3 py-2 text-left" onClick={() => add(n)}>{n}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
