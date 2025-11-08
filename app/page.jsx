"use client";
import { ChatProvider } from "./components/ChatContext";
import ChatSidebar from "./components/ChatSidebar";
import ChatWindow from "./components/ChatWindow";

export default function ChatPage() {
  return (
    <ChatProvider>
      <div className="flex flex-col md:flex-row w-full max-w-6xl h-[85vh] bg-white dark:bg-zinc-900 shadow-2xl rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
        <ChatSidebar />
        <ChatWindow />
      </div>
    </ChatProvider>
  );
}
