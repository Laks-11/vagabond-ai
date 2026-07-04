# ✈️ Vagabond AI — Travel Planner

A modern, AI-powered travel planner app that helps users create personalized trip itineraries. Built with vanilla HTML, CSS, and JavaScript — no framework required.

## 🌟 Features

- **AI Itinerary Generator** — Simulated AI produces personalized day-by-day schedules based on destination, budget, and interests
- **Interactive Maps** — Leaflet.js maps with activity markers and route paths (OpenStreetMap tiles)
- **Expense Tracker** — Real-time budget tracking with animated SVG donut charts
- **Live Weather Forecast** — 5-day forecasts via the free Open-Meteo API (no API key needed)
- **Smart Packing List** — Customized checklists based on weather conditions and trip type
- **Offline Support** — Full offline capability using browser localStorage
- **Trip Sharing** — Serverless URL-based sharing (base64 encoded trip state in URL hash)
- **Collaboration Chat** — Simulated co-traveler chat with contextual AI responses

## 🚀 Quick Start

Simply open `index.html` in any modern browser, or serve via a local HTTP server:

```bash
npx http-server -p 8080
# Then visit http://localhost:8080
```

## 🛠️ Tech Stack

| Layer       | Technology                              |
|------------|----------------------------------------|
| Structure  | HTML5 (Semantic)                        |
| Styling    | Vanilla CSS3 (Glassmorphism, Animations)|
| Logic      | Vanilla JavaScript (ES6 Modules)        |
| Maps       | Leaflet.js + OpenStreetMap (free)       |
| Weather    | Open-Meteo API (free, no key required)  |
| Icons      | Lucide Icons                            |
| Storage    | Browser localStorage (offline-first)    |

## 📁 Project Structure

```
Capstone/
├── index.html            # Main SPA layout
├── css/
│   └── style.css         # Design system & components
└── js/
    ├── app.js            # Main app router & coordinator
    ├── storage.js        # localStorage offline manager
    ├── ai.js             # Itinerary generation engine
    ├── map.js            # Leaflet map wrapper
    ├── expenses.js       # Expense tracker & SVG charts
    ├── weather.js        # Open-Meteo weather client
    ├── checklist.js      # Packing list manager
    └── collaboration.js  # URL sharing & chat simulator
```

## 👤 Author

**Laks-11** — [lakshnatomar11@gmail.com](mailto:lakshnatomar11@gmail.com)
