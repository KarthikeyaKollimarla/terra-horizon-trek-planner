# 🏔️ Terra Horizon — Interactive Trek Planner & Expedition Hub

[![Trails](https://img.shields.io/badge/Curated%20Trails-101-2d6a4f?style=for-the-badge)](./js/treks-data.js)
[![Regions](https://img.shields.io/badge/Regions-8-1b4332?style=for-the-badge)](#-regional-coverage-101-trails)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-f4a261?style=for-the-badge)](#-getting-started)
[![License: MIT](https://img.shields.io/badge/License-MIT-52b788?style=for-the-badge)](#license)

**Terra Horizon** is an interactive, travel-themed web application for discovering, comparing, and planning mountain expeditions across **India, Bhutan, and Nepal** — covering lush green monsoon trails, moderate winter snow peaks, sacred Panch Kedar pilgrimages, Sahyadri forts, Northeast waterfalls, high-altitude Himalayan passes, and the Kingdom of Bhutan.

---

## Table of Contents

- [Features](#-features)
- [Regional Coverage (101 Trails)](#-regional-coverage-101-trails)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [How It Works](#-how-it-works)
- [Tech Stack](#-tech-stack)
- [Contributing & Customization](#-contributing--customization)
- [Disclaimer](#-disclaimer)

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| **🗺️ Interactive Explorer Map** | Leaflet-powered map plotting all 101 geo-tagged trails with custom color-coded pins (Bhutan Dragon, Lush Green, Snow, Panch Kedar, Sahyadri Forts), interactive popups, and quick regional zoom presets. |
| **📅 Best-Time-to-Visit Selector** | 12-month calendar filter to instantly surface peaks in their prime lush green, bloom, or moderate snow window. |
| **🚆 Multi-Origin Transport Engine** | Door-to-trailhead routes from **Ex-Delhi (DEL/NDLS)**, **Ex-Jaipur (JAI/JP)**, and **Ex-Hyderabad (HYD/SC)** covering **Flight**, **Train**, and **Bus/Road** legs plus last-mile transfers. |
| **⛺ Overnight Tent Camping Guide** | Verified camping permissions for every trail (**88 camping-allowed**, **13 eco-lodge/core-zone restricted**), listing designated pitching grounds, campfire rules, and Leave No Trace guidelines. |
| **📈 Dual Elevation Profiles** | Dynamic HTML5 Canvas elevation charts displaying waypoint altitudes in both **meters (m)** and **feet (ft)**. |
| **🎒 Dynamic Per-Trek Packing Lists** | Combines consistent baseline essentials (rucksack, sleeping bag, shelter, poles, headlamp, first aid, hydration) with terrain-specific gear (snow microspikes, basalt climbing boots, leech socks, temple attire, tent camping kit). Progress persists in `localStorage`, with custom item support. |
| **🖨️ A4 Printable Expedition Dossier** | Generates a clean, print-ready A4 PDF/dispatch containing the **selected starting origin's transit routes**, dual elevation chart, overnight camping rules, full day-by-day itinerary, and your current gear checklist status (`PACKED` / `PENDING`). |
| **⚖️ Side-by-Side Comparison** | Floating comparison dock allowing up to 3 treks to be compared on altitude, duration, distance, difficulty, safety score, AMS risk, best months, and trailheads. |
| **🫁 AMS & Acclimatization Calculator** | Computes total elevation gain, daily ascent gradient, physiological risk level, and recommended rest days for any peak or custom itinerary. |
| **🎧 Procedural Nature Soundscape** | Built-in Web Audio API ambient audio generator (alpine ridge breeze & monsoon rainforest modes). |
| **🎒 My Expedition Backpack** | Persistent saved-treks drawer summarizing combined days, distance, and max altitude across your bookmarked trails. |

---

## 🌏 Regional Coverage (101 Trails)

| Region | Trails | Highlights |
| :--- | :---: | :--- |
| **North India (Himalayas & Panch Kedar)** | 27 | Kedarkantha, Valley of Flowers, Tungnath–Chandrashila, Madhyamaheshwar, Rudranath, Kalpeshwar, Kedarnath, Roopkund, Har Ki Dun, Dayara Bugyal, Ali Bedni, Pangarchulla, Bali Pass, Rupin Pass, Auden's Col, Kinnaur Kailash, Shrikhand Mahadev, Triund, Nag Tibba |
| **Northeast India (Eight Sisters)** | 24 | Dzukou Valley, Nongriat Double Decker Root Bridge, Nohkalikai & Seven Sisters Waterfalls, Wei Sawdong, Goechala, Sandakphu, Gorichen, Jampui Hills |
| **Maharashtra (Sahyadris)** | 20 | Harishchandragad, Harihar Fort, Kalsubai Peak, Sandhan Valley, Jivdhan, Rajmachi, Lohagad, Ratangad, Malshej & Aadrai Jungle, Tamhini Ghat, Mangi Tungi, Bhairavgarh, Gorakhgad |
| **South India (Western Ghats)** | 8 | Kudremukh, Chembra Peak (Wayanad), Kumara Parvatha, Munnar, Ooty, Brahmagiri, Tadiandamol |
| **Bhutan (Land of the Thunder Dragon)** | 7 | Tiger's Nest (Paro Taktsang), Snowman Trek, Jomolhari Base Camp, Druk Path, Dagala Thousand Lakes, Bumthang Owl Trail, Gangtey & Phobjikha Crane Valley |
| **Spiti Valley & Ladakh** | 6 | Chandratal, Pin Parvati / Bhabha, Hampta, Stok / Markha Valley & high-altitude desert circuits |
| **Nepal Classics** | 5 | Everest Base Camp (EBC), Annapurna Base Camp (ABC), North ABC, Mardi Himal |
| **Rajasthan Heritage** | 4 | Mount Abu & local Jaipur trails (Twin Tower, Bichoon, Garh Ganesh) |
| **Total** | **101** | **All geo-tagged with coordinates, itineraries, elevations & camping rules** |

---

## 🚀 Getting Started

No build step or package installation is required.

### Option 1: Open Directly in a Browser
Open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).

### Option 2: Run with the Local Node.js Server
```bash
git clone https://github.com/karhtikeyakollimarla/terra-horizon-trek-planner.git
cd terra-horizon-trek-planner
node server.js
```
Then visit **`http://localhost:3000`**.

---

## 📁 Project Structure

```text
terra-horizon-trek-planner/
├── index.html              # Main app layout, explorer map, modals, & A4 print root
├── server.js               # Zero-dependency local Node.js HTTP server
├── README.md               # Project documentation
├── .gitignore              # Git ignore rules
├── css/
│   └── style.css           # Alpine/Forest & Bhutan themes, glassmorphism, & @media print dossier
├── js/
│   ├── treks-data.js       # 101 geo-tagged treks + auto-enriched camping rules & permits
│   ├── transport-data.js   # Multi-origin transit engine (Ex-Delhi, Ex-Jaipur, Ex-Hyderabad)
│   ├── checklist-data.js   # Master packing checklist categories & presets
│   └── app.js              # Filtering, Leaflet map, dynamic packing, elevation canvas, AMS calc, print engine
└── assets/                 # Reserved for local icons & media assets
```

---

## 🧭 How It Works

1. **Discover & Filter** — Filter by region, vibe (`Bhutan Kingdom`, `Lush Green`, `Moderate Snow`, `Overnight Tent Camping`, `Panch Kedar`, `Sahyadri Rock Forts`, `High Altitude`), difficulty, month, or live search.
2. **Explore on the Map** — Click any custom SVG pin to preview the trail and open its full dossier modal.
3. **Select Your Starting City** — Inside any trek modal, toggle between **Ex-Delhi**, **Ex-Jaipur**, and **Ex-Hyderabad** to see flight, train, and bus/road routes.
4. **Check Off Your Packing List** — Each trek gets a baseline + terrain-tailored checklist saved per trek in `localStorage`. Add custom items anytime.
5. **Print Your Expedition Dossier** — Click **Print Itinerary & Checklist (Selected Place)** (or press `Ctrl + P`) to export a clean, multi-page A4 travel dossier containing your chosen origin's transit routes, elevation graph, camping regulations, full itinerary, and checked gear list.

---

## 🛠️ Tech Stack

- **HTML5 / CSS3** (Tailwind CSS CDN, custom glassmorphism & A4 `@media print` stylesheet)
- **Vanilla JavaScript (ES6+)** — zero build tools, zero npm dependencies
- **Leaflet.js** — interactive geospatial map & custom SVG marker pins
- **HTML5 Canvas** — dual metric (m & ft) elevation profile rendering & PNG export for print
- **Web Audio API** — procedural mountain breeze & monsoon rainforest soundscape
- **Node.js `http` module** — optional zero-dependency local dev server

---

## 🤝 Contributing & Customization

- **Add a new trek:** Append an entry with `id`, `name`, `region`, `lat`, `lng`, `elevationProfile`, and `itinerary` to `TREKS_DATABASE` in [`js/treks-data.js`](./js/treks-data.js). Camping metadata is enriched automatically via `enrichTreksWithCampingData()`.
- **Add a new origin city:** Extend `TRANSIT_ENGINE.origins` and routing logic in [`js/transport-data.js`](./js/transport-data.js).
- **Customize packing rules:** Update `getDynamicPackingListForTrek()` in [`js/app.js`](./js/app.js).

---

## ⚠️ Disclaimer

Always verify live weather forecasts, trail conditions, forest department permits (e.g., UNESCO core zones, Inner Line Permits, Bhutan SDF), and high-altitude medical guidance before embarking on any expedition. Practice **Leave No Trace** principles on all trails.

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
