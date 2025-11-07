Next.js & Ably Realtime Chat App

This is a simple, modern, and real-time chat application built using Next.js 14 (App Router) and the Ably platform.

It features a clean, responsive UI, an online presence list, message history, and a real-time typing indicator.

Features

Real-time Messaging: Instantly send and receive messages in a public chat room.

Message History: Automatically loads the last 50 messages when you join.

Online Presence: See a list of all users currently connected to the chat room.

Typing Indicator: See who is currently typing a message.

Secure Token Authentication: Uses a Next.js API route as a "gatekeeper" to securely vend temporary Ably tokens to clients.

Modern UI: Built with Tailwind CSS, featuring light/dark mode and a responsive design.

Tech Stack

Next.js 14 (App Router): For the frontend and serverless API route.

React (Client Components): For the chat interface and state management.

Ably: For real-time messaging, presence, and message history.

Tailwind CSS: For styling the user interface.

How It Works

The application is split into two main parts:

Frontend (app/page.jsx): A React client component that handles the chat UI. It connects to Ably using a token it fetches from our own backend. It subscribes to message and presence events to create the real-time experience.

Backend (app/api/createToken/route.js): A Next.js API route that runs on the server. This route holds the secret Ably API Key. It is responsible for generating and signing temporary (and more limited) tokens for clients to use. This is the standard, secure way to authenticate clients without exposing your secret API key.

🚀 Getting Started

Follow these instructions to get the project running on your local machine.

1. Prerequisites

Node.js (v18 or later)

An Ably Account (a free account is all you need)

2. Installation

Clone the repository (or download the files):

git clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
cd your-repo-name


Install dependencies:

npm install


3. Ably Setup (Most Important Step!)

Log in to your Ably Dashboard.

Click "Create New App" (or select an existing one).

Go to the "API Keys" tab.

Copy your secret API Key. It will look something like APP_ID.KEY_ID:KEY_SECRET.

4. Set Environment Variables

You must create a .env.local file in the root of your project to store your API key.

Create a new file in the project root named .env.local:

touch .env.local


Add your Ably API key and a channel name to this file:

# .env.local

# This is your SECRET key. It is only used by the server.
ABLY_API_KEY=YOUR_API_KEY_GOES_HERE

# This is a PUBLIC value, used by the client.
# You can name this anything you want.
NEXT_PUBLIC_CHANNEL_NAME=ably-chat-room


(Replace YOUR_API_KEY_GOES_HERE with the key you copied from your Ably dashboard.)

5. Run the Development Server

You must restart your server after creating the .env.local file.

npm run dev


Open http://localhost:3000 in your browser. Open it in two (or more) separate tabs or browser windows to simulate multiple users and see the chat and presence features in action!

Deployment

The easiest way to deploy this app is on Vercel.

When you deploy, you will need to set the same environment variables in your Vercel project settings:

ABLY_API_KEY: Set this to your secret Ably API key.

NEXT_PUBLIC_CHANNEL_NAME: Set this to your public channel name (e.g., ably-chat-room).