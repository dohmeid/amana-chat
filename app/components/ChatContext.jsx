"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { generateRandomName } from "../utility/utils";
import Ably from "ably";

const ChatContext = createContext();

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [presence, setPresence] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const [clientId] = useState(generateRandomName());
  const ablyRef = useRef(null);
  const channelRef = useRef(null);

  useEffect(() => {
    const ably = new Ably.Realtime({ authUrl: `/api/createToken?clientId=${clientId}` });
    ablyRef.current = ably;
    ably.connection.on("connected", () => setConnected(true));
    ably.connection.on("disconnected", () => setConnected(false));

    const channel = ably.channels.get(process.env.NEXT_PUBLIC_CHANNEL_NAME || "chat:default");
    channelRef.current = channel;

    // Load messages + subscribe
    channel.history({ limit: 50 }, (_, result) => {
      const items = result.items.map(m => ({
        id: m.id,
        text: m.data,
        clientId: m.clientId || "unknown",
        timestamp: m.timestamp,
      }));
      setMessages(items.reverse());
    });
    channel.subscribe("message", msg => {
      setMessages(prev => [...prev, { id: msg.id, text: msg.data, clientId: msg.clientId, timestamp: msg.timestamp }]);
    });

    // Presence
    channel.presence.enter({ isTyping: false });
    channel.presence.get((_, members) => setPresence(members || []));
    channel.presence.subscribe("enter", member => setPresence(prev => [...prev.filter(p => p.clientId !== member.clientId), member]));
    channel.presence.subscribe("leave", member => setPresence(prev => prev.filter(p => p.clientId !== member.clientId)));
    channel.presence.subscribe("update", member => {
      setTypingUsers(prev => {
        const users = new Set(prev);
        if (member.data?.isTyping) users.add(member.clientId);
        else users.delete(member.clientId);
        return [...users];
      });
    });

    return () => {
      channel.unsubscribe();
      channel.presence.leave();
      ably.close();
    };
  }, [clientId]);

  const sendMessage = text => channelRef.current?.publish("message", text);

  const setTyping = isTyping => {
    channelRef.current?.presence.update({ isTyping });
  };

  return (
    <ChatContext.Provider value={{
      clientId, connected, messages, presence, typingUsers,
      sendMessage, setTyping
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
