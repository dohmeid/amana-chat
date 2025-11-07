"use client";

import { useEffect, useRef, useState } from "react";
import Ably from "ably";

// Generate a unique, random client ID once per component mount
const getClientId = () => "user-" + Math.random().toString(36).substring(2, 9);

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [presence, setPresence] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [clientId] = useState(getClientId());
  const [connected, setConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);

  // Refs
  const ablyRef = useRef(null);
  const channelRef = useRef(null);
  const messageEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Scroll to the bottom whenever messages change
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Initialize Ably
    const ably = new Ably.Realtime({
      authUrl: `/api/createToken?clientId=${clientId}`,
    });
    
    ablyRef.current = ably;

    // --- Connection Listeners ---
    ably.connection.on("connected", () => setConnected(true));
    ably.connection.on("disconnected", () => setConnected(false));
    ably.connection.on("failed", (err) => console.error("Ably connection failed:", err));

    // --- Channel & History ---
    const channelName = process.env.NEXT_PUBLIC_CHANNEL_NAME || "chat:default";
    const channel = ably.channels.get(channelName);
    channelRef.current = channel;

    // Load history
    channel.history({ limit: 50 }, (err, result) => {
      if (err) {
        console.error("History error:", err);
        return;
      }
      const historyMessages = result.items.map((m) => ({
        clientId: m.clientId || "unknown",
        text: m.data,
        id: m.id,
        timestamp: m.timestamp,
      }));
      setMessages(historyMessages.reverse());
    });

    // --- Subscribe to new messages ---
    channel.subscribe("message", (msg) => {
      const newMessage = {
        clientId: msg.clientId || "unknown",
        text: msg.data,
        id: msg.id,
        timestamp: msg.timestamp,
      };
      setMessages((prev) => [...prev, newMessage]);
    });

    // --- Presence (Who is online + Typing) ---

    // Get initial presence list
    channel.presence.get((err, members) => {
      if (!err && members) {
        setPresence(members);
        // Also set initial typing users
        setTypingUsers(members.filter(m => m.data?.isTyping).map(m => m.clientId));
      }
    });

    // Handle presence updates (for typing indicator)
    channel.presence.subscribe('update', (member) => {
      setTypingUsers((prev) => {
        if (member.data?.isTyping) {
          return [...prev, member.clientId].filter((val, i, self) => self.indexOf(val) === i); // Add (unique)
        } else {
          return prev.filter((id) => id !== member.clientId); // Remove
        }
      });
    });

    // Subscribe to new users entering
    channel.presence.subscribe("enter", (member) => {
      setPresence((prev) => [...prev, member].filter((val, i, self) => self.findIndex(m => m.clientId === val.clientId) === i));
      if (member.data?.isTyping) {
        setTypingUsers((prev) => [...prev, member.clientId].filter((val, i, self) => self.indexOf(val) === i));
      }
    });

    // Subscribe to users leaving
    channel.presence.subscribe("leave", (member) => {
      setPresence((prev) => prev.filter((m) => m.clientId !== member.clientId));
      setTypingUsers((prev) => prev.filter((id) => id !== member.clientId)); // Also remove from typing
    });

    // Enter this client into the presence set
    channel.presence.enter({ isTyping: false }); // Initial state: not typing

    // --- Cleanup ---
    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current.presence.leave();
      }
      if (ablyRef.current) {
        ablyRef.current.close();
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [clientId]);

  // --- Typing Indicator Logic ---
  const handleInputChange = (e) => {
    setInputValue(e.target.value);

    // If not already typing, send a "typing: true" update
    if (typingTimeoutRef.current === null) {
      channelRef.current?.presence.update({ isTyping: true });
    } else {
      // Clear existing timeout
      clearTimeout(typingTimeoutRef.current);
    }

    // Set a new timeout to send "typing: false" after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      channelRef.current?.presence.update({ isTyping: false });
      typingTimeoutRef.current = null;
    }, 2000);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || !channelRef.current) return;

    // Publish the message
    channelRef.current.publish("message", text);
    
    // Clear input
    setInputValue("");
    
    // Stop typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    channelRef.current?.presence.update({ isTyping: false });
  };

  // Helper to format timestamp
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // Format the "is typing" message
  const getTypingMessage = () => {
    const users = typingUsers.filter(id => id !== clientId); // Don't show "You are typing"
    if (users.length === 0) return null;
    if (users.length === 1) return `${users[0]} is typing...`;
    if (users.length === 2) return `${users[0]} and ${users[1]} are typing...`;
    return "Several people are typing...";
  };

  const typingMessage = getTypingMessage();

  return (
    <div className="flex flex-col md:flex-row w-full max-w-6xl h-[85vh] bg-white dark:bg-zinc-900 shadow-2xl rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
      
      {/* Sidebar - Online Users */}
      <div className="w-full md:w-1/4 bg-zinc-50 dark:bg-zinc-800 p-4 border-b md:border-r border-zinc-200 dark:border-zinc-700 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-zinc-800 dark:text-white">Online Users</h2>
          <span className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
                title={connected ? 'Connected' : 'Disconnected'}>
          </span>
        </div>
        <ul className="space-y-3">
          {presence.map((p) => (
            <li key={p.clientId} className="flex items-center space-x-3">
              <span className={`w-2.5 h-2.5 bg-green-400 rounded-full ${connected ? 'animate-pulse' : ''}`}></span>
              <span className="text-zinc-700 dark:text-zinc-300 truncate" title={p.clientId}>
                {p.clientId === clientId ? `${p.clientId} (You)` : p.clientId}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-6 border-t border-zinc-300 dark:border-zinc-700">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Your Connection ID:</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-500 break-all mt-1">{clientId}</p>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Message List */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {messages.map((m) => {
            const isMe = m.clientId === clientId;
            return (
              <div
                key={m.id}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs md:max-w-md p-3 rounded-lg shadow-md ${
                    isMe
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white rounded-bl-none"
                  }`}
                >
                  <p className="text-xs font-semibold opacity-80 mb-1">
                    {isMe ? "You" : m.clientId}
                  </p>
                  <p className="text-sm">{m.text}</p>
                  <p className="text-xs text-right opacity-70 mt-1">
                    {formatTime(m.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
          {/* Empty div to act as a scroll target */}
          <div ref={messageEndRef} />
        </div>

        {/* Typing Indicator */}
        <div className="h-6 px-4 pb-2">
          {typingMessage && (
            <span className="text-sm text-zinc-500 dark:text-zinc-400 italic">
              {typingMessage}
            </span>
          )}
        </div>

        {/* Message Input Form */}
        <form onSubmit={sendMessage} className="p-4 bg-zinc-100 dark:bg-zinc-800 border-t border-zinc-200 dark:border-zinc-700 flex items-center space-x-3">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder={connected ? "Type a message..." : "Connecting..."}
            className="flex-1 border rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-700 dark:text-white dark:border-zinc-600"
            disabled={!connected}
          />
          <button
            type="submit"
            className="bg-blue-600 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!connected || inputValue.trim().length === 0}
          >
            {/* Send Icon SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.875L5.999 12zm0 0h7.5" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}