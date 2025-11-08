<div align="center">
  
# 💬 Next.js & Ably Realtime Chat App
  
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![Ably](https://img.shields.io/badge/Ably-Realtime-red)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-blue?logo=tailwindcss)
</div>

A **modern, real-time chat application** built with **Next.js 14 (App Router)** and **Ably Realtime**. It features a sleek UI, real-time messaging, typing indicators, and live user presence.

## ✨ Features

- ⚡ **Real-time Messaging:** Instantly send and receive messages in a public chat room.  
- 🕓 **Message History:** Loads the last 50 messages when you join the room.  
- 👥 **Online Presence:** See all connected users in real time.  
- 💬 **Typing Indicator:** Know when someone is typing a message.  
- 🔐 **Secure Token Authentication:** Server-side token vending keeps your Ably API key safe.  
- 🎨 **Modern UI:** Clean, responsive design with Tailwind CSS and dark mode support.


## 🧠 Tech Stack

| Technology | Purpose |
|-------------|----------|
| **Next.js 14 (App Router)** | Frontend framework & serverless API routes |
| **React** | Chat UI and state management |
| **Ably** | Real-time messaging, presence, and history |
| **Tailwind CSS** | Styling and responsive design |



## 🏗️ How It Works

### 🔹 Frontend — `app/page.jsx`
- A **React Client Component** that connects to Ably using a token fetched from your own backend.  
- Subscribes to **message** and **presence** events for real-time updates.

### 🔹 Backend — `app/api/createToken/route.js`
- A **Next.js API Route** that securely holds your **Ably Secret API Key**.  
- Generates short-lived **Ably tokens** for clients.  
- This ensures clients can connect without exposing your private credentials.



## 🚀 Getting Started

#### 🧩 Prerequisites
- **Node.js** ≥ v18  
- **An Ably Account** (free plan works perfectly)

#### ⚙️ Installation

Clone the repository:
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

Install dependencies:
```bash
npm install
```

#### 🔑 Ably Setup (Important Step)

1. Log in to your [Ably Dashboard](https://ably.com/dashboard).  
2. Click **“Create New App”** (or use an existing one).  
3. Go to the **API Keys** tab.  
4. Copy your **Secret API Key** — it should look like this:  
   ```
   APP_ID.KEY_ID:KEY_SECRET
   ```

#### 🧾 Environment Variables

Create a `.env.local` file in the root directory:

```bash
touch .env.local
```

Add the following variables:

```bash
# Used only on the server (SECRET)
ABLY_API_KEY=YOUR_API_KEY_GOES_HERE

# Used on the client (PUBLIC)
NEXT_PUBLIC_CHANNEL_NAME=ably-chat-room
```

> ⚠️ Never expose your `ABLY_API_KEY` in client-side code.


#### 🧪 Run the Development Server

Start your local server:
```bash
npm run dev
```

Then open your browser and go to:  
👉 [http://localhost:3000](http://localhost:3000)

Open multiple browser tabs or devices to simulate different users and see:
- Real-time chat updates  
- Live user presence  
- Typing indicators  


## ☁️ Deployment

The easiest way to deploy is with **[Vercel](https://vercel.com/)**.

1. Push your code to GitHub.  
2. Import your repo into Vercel.  
3. Add your environment variables under **Project Settings → Environment Variables**:

| Key | Value |
|-----|--------|
| `ABLY_API_KEY` | Your secret Ably API key |
| `NEXT_PUBLIC_CHANNEL_NAME` | Your channel name (e.g. `ably-chat-room`) |

Vercel will automatically build and deploy your app.


## ❤️ Acknowledgments
- [Ably Realtime](https://ably.com/) for their amazing real-time infrastructure.  
- [Next.js](https://nextjs.org/) team for App Router and serverless APIs.  
- [Tailwind CSS](https://tailwindcss.com/) for clean and flexible styling.


## 📜 License
This project is licensed under the **MIT License** — feel free to use and modify it as you like.


<div align="center">
  
**Made with ❤️ using Next.js, Ably, and Tailwind CSS.**
</div>
