"use client";
import { useChat } from "./ChatContext";

export default function ChatSidebar() {
  const { presence, clientId, connected } = useChat();

  return (
    <div className="w-full md:w-1/4 bg-zinc-50 dark:bg-zinc-800 p-4 border-b md:border-r border-zinc-200 dark:border-zinc-700 overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-zinc-800 dark:text-white">Online Users</h2>
        <span className={`w-3 h-3 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}></span>
      </div>
      <ul className="space-y-3">
        {presence.map((p) => (
          <li key={p.clientId} className="flex items-center space-x-3">
            <span className={`w-2.5 h-2.5 bg-green-400 rounded-full ${connected ? "animate-pulse" : ""}`}></span>
            <span className="text-zinc-700 dark:text-zinc-300 truncate">
              {p.clientId === clientId ? `${p.clientId} (You)` : p.clientId}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
