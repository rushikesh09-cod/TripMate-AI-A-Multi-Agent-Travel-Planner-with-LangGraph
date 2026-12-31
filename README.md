# TripMate AI — Multi-Agent Travel Planner

**Live Demo:** [[Open TripMate AI on Render](https://onrender.com)](https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com)

TripMate AI converts a plain-text trip prompt into an organized travel guide with flight options, stay recommendations, and a daily schedule. It coordinates multiple specialized agents through **LangGraph**, **LangChain**, and **FastAPI**.

---

## Live Application

Launch the hosted app in your browser:
[- **[TripMate AI Live App](https://onrender.com)**](https://tripmate-ai-a-multi-agent-travel-planner-zixw.onrender.com)

*(Hosted on Render's free tier—if the app has been idle, allow ~50 seconds for the container to wake up on your first visit.)*

---

## Overview

Instead of switching across separate booking portals, search engines, and notes, TripMate AI runs four coordinated agents in one pipeline:

1. **Flight Agent** — Gathers airline and route details using AviationStack.
2. **Hotel Agent** — Finds lodging options and nightly rate estimates using Tavily.
3. **Itinerary Agent** — Builds a practical, budget-conscious day-by-day plan.
4. **Final Agent** — Formats all findings into a clean, readable travel report.

---

## Core Capabilities

- **Flight Discovery** via AviationStack data
- **Accommodation Search** powered by Tavily
- **Multi-Agent Routing** managed by LangGraph
- **Day-by-Day Itinerary Generation** with budget awareness
- **FastAPI Server & Web UI** built with Jinja2, HTML, CSS, and JavaScript
- **Persistent Thread History** stored in PostgreSQL
- **Fast Inference** driven by Groq LLMs

---

## Technology Stack

- **Web & API:** Python 3.10+, FastAPI, Jinja2
- **Frontend:** HTML, CSS, JavaScript
- **Agent Framework:** LangGraph, LangChain, Groq
- **Storage:** PostgreSQL
- **Data Providers:** AviationStack, Tavily

---

## Directory Layout

```text
.
├── app.py                # FastAPI server and endpoints
├── backend.py            # LangGraph state machine and agent nodes
├── Dockerfile            # Container build configuration for deployment
├── requirements.txt      # Python package dependencies
├── static/               # CSS and client-side scripts
├── templates/            # Jinja2 HTML views
└── tools/                # API wrappers for flights and search
