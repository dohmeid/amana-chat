export const generateRandomName = () => {
  const adjectives = ["Quick", "Bright", "Wise", "Happy", "Silent", "Brave", "Calm", "Eager"];
  const nouns = ["Fox", "Tiger", "Panda", "Lion", "Bear", "Wolf", "Eagle", "Hawk"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 99);
  return `${adj}${noun}${num}`;
};

export const getUserColor = (clientId) => {
  const colors = ["text-red-500", "text-blue-500", "text-green-500", "text-yellow-500", "text-purple-500", "text-pink-500", "text-indigo-500", "text-orange-500"];
  let hash = 0;
  for (let i = 0; i < clientId.length; i++) hash = clientId.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

export const formatTime = (ts) =>
  new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
