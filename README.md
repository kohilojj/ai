AI-teachable Chatbot - Starter (Full backend + frontend)

Instructions:
1) Set MONGO_URI in .env if you want persistent DB (MongoDB Atlas recommended).
2) npm install
3) npm start
4) Serve frontend files (index.html) from same origin or set apiBase in chat.js to backend URL.
Endpoints:
- POST /api/chat {message}
- POST /api/teach {prompt,response,tags}
- GET  /api/stats
- GET  /api/export
- POST /api/import

This starter uses MongoDB text index for retrieval. It is designed to scale to 100k+ docs when backed by Atlas.
