# ✈️ TripMate AI — A Multi-Agent Travel Planner with LangGraph

🌐 **Live Demo:** [https://onrender.com]([https://onrender.com](https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com))

An open-source AI travel planner that turns a natural-language trip request into a practical travel plan with flight suggestions, hotel ideas, and a day-by-day itinerary. The project uses a multi-agent workflow built with **LangGraph**, **LangChain**, and **FastAPI**.

---

## Live Application

Try the deployed web app directly in your browser:
👉 **[Launch TripMate AI Live]([https://onrender.com](https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com))**

*(Note: Hosted on Render's free tier—if inactive, the first request may take ~30–50 seconds to wake up.)*

---

## Why This Project?

Planning a trip usually means jumping between multiple websites, tools, and spreadsheets. This project brings that flow into one experience by combining:

- A **flight-search agent**
- A **hotel-research agent**
- An **itinerary-planning agent**
- A **final response agent**

All coordinated through a **LangGraph** workflow.

---

## Features

- ✈️ **Flight research** using AviationStack
- 🏨 **Hotel suggestions** using Tavily search
- 🧠 **Multi-agent orchestration** with LangGraph
- 📝 **Structured travel itinerary** generation
- 🌐 **FastAPI backend** with a simple web interface
- 💾 **Conversation state persistence** using PostgreSQL
- ⚡ **LLM-powered responses** with Groq

---

## Tech Stack

- **Backend:** Python 3.10+, FastAPI, Jinja2
- **Frontend:** HTML, CSS, JavaScript
- **AI & Orchestration:** LangGraph, LangChain, Groq LLMs
- **Database:** PostgreSQL
- **External APIs:** Tavily API, AviationStack API

---

## Project Structure

```text
.
├── app.py                # FastAPI app entry point
├── backend.py            # LangGraph travel workflow
├── requirements.txt      # Python dependencies
├── static/               # Static frontend assets
├── templates/            # HTML templates
└── tools/                # Flight and web search integrations
