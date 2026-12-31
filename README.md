# TripMate AI — Multi-Agent Travel Planner

**Live Demo:** https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com

An AI travel assistant that converts plain-text trip ideas into structured plans covering flights, stays, and daily schedules. Built with **LangGraph**, **LangChain**, **FastAPI**, **Groq**, and **PostgreSQL**.

---

## Live Application

Open the deployed web app directly:
https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com

*(Hosted on Render's free tier—if the server is idle, allow ~50 seconds for the container to wake up on the first visit.)*

---

## Key Highlights

- **Multi-Agent Coordination:** Separate specialized nodes for flight lookup, lodging research, daily planning, and final formatting using LangGraph.
- **Live Data Sources:** Combines AviationStack flight data with Tavily web search.
- **Saved Trip History:** Stores conversation threads in PostgreSQL so users can revisit past plans.
- **Interactive Web Interface:** Includes quick destination presets, live agent metrics, copy-to-clipboard, and PDF export.

---

## Tech Stack

- **Backend:** Python 3.10+, FastAPI, Jinja2
- **AI & Orchestration:** LangGraph, LangChain, Groq
- **Database:** PostgreSQL
- **Frontend:** HTML, CSS, JavaScript
- **APIs:** AviationStack, Tavily

---

## Project Layout

```text
.
├── app.py                # FastAPI routes and server entry point
├── backend.py            # LangGraph state machine and agent nodes
├── Dockerfile            # Container build configuration
├── requirements.txt      # Python dependencies
├── static/               # Stylesheets and frontend scripts
├── templates/            # HTML templates
└── tools/                # External API helper utilities
