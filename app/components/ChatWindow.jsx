"use client";
import { useRef, useEffect, useState } from "react";
import { useChat } from "./ChatContext";
import { getUserColor, formatTime } from "../utility/utils";

export default function ChatWindow() {
  const { messages, clientId, typingUsers, sendMessage, setTyping, connected } = useChat();
  const [input, setInput] = useState("");
  const messageEndRef = useRef(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    setTyping(true);
    clearTimeout(window.typingTimer);
    window.typingTimer = setTimeout(() => setTyping(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput("");
    setTyping(false);
  };

  const typingText = (() => {
    const others = typingUsers.filter(u => u !== clientId);
    if (!others.length) return null;
    if (others.length === 1) return `${others[0]} is typing...`;
    return "Several users are typing...";
  })();

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((m) => {
          const isMe = m.clientId === clientId;
          const color = isMe ? "" : getUserColor(m.clientId);
          return (
            <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-xs md:max-w-md p-3 rounded-lg shadow-md ${isMe ? "bg-blue-600 text-white rounded-br-none" : "bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white rounded-bl-none"
                }`}>
                <p className={`text-xs font-semibold opacity-80 mb-1 ${color}`}>
                  {isMe ? "You" : m.clientId}
                </p>
                <p>{m.text}</p>
                <p className="text-xs text-right opacity-70 mt-1">{formatTime(m.timestamp)}</p>
              </div>
            </div>
          );
        })}
        <div ref={messageEndRef} />
      </div>

      {typingText && <div className="h-6 px-4 text-sm italic text-zinc-500 dark:text-zinc-400">{typingText}</div>}

      <form onSubmit={handleSubmit} className="p-4 bg-zinc-100 dark:bg-zinc-800 border-t flex items-center space-x-3">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder={connected ? "Type a message..." : "Connecting..."}
          disabled={!connected}
          className="flex-1 border rounded-full py-2 px-4 focus:ring-2 focus:ring-blue-500 dark:bg-zinc-700 dark:text-white dark:border-zinc-600"
        />
        <button type="submit" disabled={!connected || !input.trim()} className="bg-blue-600 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center hover:bg-blue-700">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.875L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>
    </div>
  );
}
