/**
 * Alpine Horizons & Lush Trails - Master Expedition Controller
 * Production Grade Features:
 * - Dynamic Tailored Packing List per Trek (Baseline + Specialized + Per-Trek Storage)
 * - Multi-Hub Transport Engine (Ex-Delhi, Ex-Jaipur, Ex-Hyderabad) with Flight, Train, & Bus
 * - Dual Elevation Chart in Meters (m) AND Feet (ft) on Canvas
 * - Leaflet Interactive Explorer Map & Bhutan Kingdom Focus
 * - Side-by-Side Trail Comparison Tool
 * - High-Altitude AMS & Acclimatization Rate Calculator
 * - Magazine-Quality A4 Print / PDF Expedition Dossier
 */

// Application State
const state = {
  selectedRegion: "all",
  selectedVibe: "all",
  selectedDifficulty: "all",
  selectedMonth: "all",
  searchQuery: "",
  activeOrigin: "delhi", // delhi | jaipur | hyderabad
  activeTrekModal: null,
  activeTrekPackingChecked: new Set(),
  activeTrekCustomItems: [],
  savedTreks: new Set(JSON.parse(localStorage.getItem("my_saved_treks") || "[]")),
  compareList: new Set(),
  map: null,
  mapMarkers: [],
  audioPlaying: false,
  soundscapeMode: "breeze"
};

// ===================================================
// INITIALIZATION
// ===================================================
document.addEventListener("DOMContentLoaded", () => {
  initMonthSelector();
  initFilterButtons();
  initSearchInput();
  renderTrekCards();
  updateBackpackBadge();
  initModalListeners();
  initExplorerMap();
  initComparisonTool();
  initAmsCalculator();
  initSoundscape();
});

// ===================================================
// 1. MONTH SELECTOR & BEST TIME TO VISIT
// ===================================================
function initMonthSelector() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const container = document.getElementById("month-selector-grid");
  if (!container) return;

  container.innerHTML = `
    <div class="month-pill ${state.selectedMonth === 'all' ? 'active' : ''}" data-month="all">
      <span class="text-xs uppercase">All</span>
      <span class="text-[10px] opacity-75">Year</span>
    </div>
  ` + months.map(m => `
    <div class="month-pill ${state.selectedMonth === m ? 'active' : ''}" data-month="${m}">
      <span>${m}</span>
      <span class="text-[9px] opacity-75">${getMonthIcon(m)}</span>
    </div>
  `).join("");

  container.querySelectorAll(".month-pill").forEach(el => {
    el.addEventListener("click", () => {
      container.querySelectorAll(".month-pill").forEach(p => p.classList.remove("active"));
      el.classList.add("active");
      state.selectedMonth = el.dataset.month;
      renderTrekCards();
      updateMapMarkers();
    });
  });
}

function getMonthIcon(month) {
  if (["Dec", "Jan", "Feb"].includes(month)) return "❄️ Snow";
  if (["Jul", "Aug", "Sep"].includes(month)) return "🌿 Lush";
  if (["Mar", "Apr", "May"].includes(month)) return "🌸 Spring";
  return "🍂 Gold";
}

// ===================================================
// 2. FILTERING ENGINE
// ===================================================
function initFilterButtons() {
  document.querySelectorAll("[data-filter-region]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter-region]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedRegion = btn.dataset.filterRegion;
      renderTrekCards();
      updateMapMarkers();
      focusMapOnRegion(state.selectedRegion);
    });
  });

  document.querySelectorAll("[data-filter-vibe]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter-vibe]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedVibe = btn.dataset.filterVibe;
      renderTrekCards();
      updateMapMarkers();
    });
  });

  const diffSelect = document.getElementById("diff-select");
  if (diffSelect) {
    diffSelect.addEventListener("change", (e) => {
      state.selectedDifficulty = e.target.value;
      renderTrekCards();
      updateMapMarkers();
    });
  }
}

function initSearchInput() {
  const searchInput = document.getElementById("trek-search");
  if (!searchInput) return;

  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value.toLowerCase().trim();
    renderTrekCards();
    updateMapMarkers();
  });
}

function filterTreks() {
  return TREKS_DATABASE.filter(trek => {
    // Region Filter
    if (state.selectedRegion !== "all") {
      if (state.selectedRegion === "bhutan" && trek.region !== "Bhutan") return false;
      if (state.selectedRegion === "north" && trek.region !== "North India") return false;
      if (state.selectedRegion === "sahyadri" && trek.region !== "Maharashtra (Sahyadris)") return false;
      if (state.selectedRegion === "south" && trek.region !== "South India") return false;
      if (state.selectedRegion === "northeast" && trek.region !== "Northeast India") return false;
      if (state.selectedRegion === "nepal" && trek.region !== "Nepal Classics") return false;
      if (state.selectedRegion === "spiti" && trek.region !== "Spiti & Ladakh") return false;
      if (state.selectedRegion === "rajasthan" && trek.region !== "Rajasthan Heritage") return false;
    }

    // Vibe Filter
    if (state.selectedVibe !== "all") {
      if (state.selectedVibe === "bhutan" && !trek.vibe.includes("Bhutan Kingdom")) return false;
      if (state.selectedVibe === "lush" && !trek.vibe.includes("Lush Green")) return false;
      if (state.selectedVibe === "snow" && !trek.vibe.includes("Moderate Snow")) return false;
      if (state.selectedVibe === "camping" && (!trek.camping || !trek.camping.allowed)) return false;
      if (state.selectedVibe === "panch" && !trek.vibe.includes("Panch Kedar")) return false;
      if (state.selectedVibe === "fort" && !trek.vibe.includes("Sahyadri Fort")) return false;
      if (state.selectedVibe === "altitude" && !trek.vibe.includes("High Altitude")) return false;
    }

    // Difficulty Filter
    if (state.selectedDifficulty !== "all" && !trek.difficulty.toLowerCase().includes(state.selectedDifficulty)) {
      return false;
    }

    // Month Filter
    if (state.selectedMonth !== "all") {
      const inBest = trek.bestMonths.some(m => m.includes(state.selectedMonth));
      const inSnow = trek.snowMonths && trek.snowMonths.some(m => m.includes(state.selectedMonth));
      const inLush = trek.lushMonths && trek.lushMonths.some(m => m.includes(state.selectedMonth));
      if (!inBest && !inSnow && !inLush) return false;
    }

    // Search Query
    if (state.searchQuery) {
      const q = state.searchQuery;
      const match = trek.name.toLowerCase().includes(q) ||
                    trek.subRegion.toLowerCase().includes(q) ||
                    trek.state.toLowerCase().includes(q) ||
                    trek.trailhead.toLowerCase().includes(q) ||
                    trek.summary.toLowerCase().includes(q) ||
                    trek.scenicHighlight.toLowerCase().includes(q) ||
                    trek.vibe.some(v => v.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });
}

// ===================================================
// 3. RENDERING TREK CARDS
// ===================================================
function renderTrekCards() {
  const container = document.getElementById("trek-cards-grid");
  const countEl = document.getElementById("trek-count-display");
  if (!container) return;

  const filtered = filterTreks();

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${TREKS_DATABASE.length} curated trails`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-muted">
        <i class="fa-solid fa-mountain-sun text-5xl mb-4 text-[#52b788] opacity-60"></i>
        <h3 class="text-xl font-bold text-white mb-2">No trails matching your criteria</h3>
        <p class="text-sm max-w-md mx-auto mb-6 text-[#95a59c]">Try adjusting your month, vibe, or region filters to explore other stunning peaks across Bhutan, India, and Nepal.</p>
        <button onclick="resetAllFilters()" class="px-5 py-2 rounded-full bg-[#2d6a4f] hover:bg-[#52b788] text-white text-sm font-semibold transition">
          Reset All Filters
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(trek => {
    const isSaved = state.savedTreks.has(trek.id);
    const isCompared = state.compareList.has(trek.id);
    const diffClass = getDiffClass(trek.difficulty);
    const isSnowPrime = state.selectedMonth !== "all" && trek.snowMonths?.some(m => m.includes(state.selectedMonth));
    const isLushPrime = state.selectedMonth !== "all" && trek.lushMonths?.some(m => m.includes(state.selectedMonth));

    return `
      <div class="glass-panel p-6 trek-card flex flex-col justify-between relative group cursor-pointer" onclick="openTrekModal('${trek.id}')">
        <div>
          <!-- Header Bar -->
          <div class="flex items-start justify-between gap-3 mb-3">
            <span class="tag-badge ${diffClass}">${trek.difficulty}</span>
            <div class="flex items-center gap-2" onclick="event.stopPropagation()">
              <!-- Compare Button -->
              <button onclick="toggleCompareTrek('${trek.id}')" title="Compare Side-by-Side"
                class="px-2 py-1 rounded-md text-[11px] font-semibold transition flex items-center gap-1 border ${isCompared ? 'bg-[#f4a261] text-[#08130e] border-[#f4a261]' : 'bg-[rgba(16,35,26,0.8)] text-[#95a59c] border-[rgba(82,183,136,0.2)] hover:text-white'}">
                <i class="fa-solid fa-scale-balanced text-[10px]"></i> Compare
              </button>
              <!-- Bookmark Button -->
              <button onclick="toggleSaveTrek('${trek.id}')" title="${isSaved ? 'Remove from Backpack' : 'Add to Backpack'}" 
                class="w-7 h-7 rounded-full flex items-center justify-center transition ${isSaved ? 'bg-[#52b788] text-[#08130e]' : 'bg-[#16382b] text-[#95a59c] hover:text-white'}">
                <i class="fa-${isSaved ? 'solid' : 'regular'} fa-bookmark text-xs"></i>
              </button>
            </div>
          </div>

          <!-- Trek Title & Location -->
          <h3 class="text-xl font-bold text-white group-hover:text-[#52b788] transition mb-1 leading-snug">
            ${trek.name}
          </h3>
          <p class="text-xs text-[#95a59c] flex items-center gap-1.5 mb-3 font-medium">
            <i class="fa-solid fa-location-dot ${trek.region === 'Bhutan' ? 'text-[#fca311]' : 'text-[#f4a261]'}"></i>
            ${trek.subRegion}, ${trek.state}
          </p>

          <!-- Core Stats Row with Dual Altitudes (m & ft) -->
          <div class="grid grid-cols-3 gap-2 py-3 px-3.5 my-3 rounded-xl bg-[rgba(8,19,14,0.7)] border border-[rgba(82,183,136,0.15)] text-center">
            <div>
              <span class="block text-[11px] text-[#95a59c] uppercase font-semibold">Max Alt</span>
              <span class="font-bold text-sm text-[#caf0f8]">${trek.altitude} m</span>
              <span class="block text-[10px] text-[#74c69d] font-semibold">${trek.altitudeFt.toLocaleString()} ft</span>
            </div>
            <div class="border-x border-[rgba(82,183,136,0.15)]">
              <span class="block text-[11px] text-[#95a59c] uppercase font-semibold">Duration</span>
              <span class="font-bold text-sm text-[#74c69d]">${trek.durationDays} ${trek.durationDays === 1 ? 'Day' : 'Days'}</span>
              <span class="block text-[10px] text-[#63776d]">${trek.distanceKm} km</span>
            </div>
            <div>
              <span class="block text-[11px] text-[#95a59c] uppercase font-semibold">Safety</span>
              <span class="font-bold text-sm text-[#f4a261] flex items-center justify-center gap-1">
                <i class="fa-solid fa-shield-halved text-xs"></i> ${trek.safetyScore}/5
              </span>
              <span class="block text-[10px] text-[#63776d]">AMS: ${trek.amsRisk}</span>
            </div>
          </div>

          <!-- Highlight Summary -->
          <p class="text-xs text-[#95a59c] line-clamp-2 mb-3 leading-relaxed">
            ${trek.summary}
          </p>

          <!-- Vibe & Experience Tags -->
          <div class="flex flex-wrap gap-1.5 mb-4">
            ${trek.vibe.map(v => `<span class="tag-badge ${getVibeClass(v)}">${v}</span>`).join("")}
            ${trek.camping && trek.camping.allowed ? `<span class="tag-badge text-[#74c69d] bg-[rgba(82,183,136,0.12)] border-[rgba(82,183,136,0.3)]"><i class="fa-solid fa-campground mr-1"></i> Camping</span>` : ''}
            ${isLushPrime ? `<span class="tag-badge tag-lush"><i class="fa-solid fa-leaf"></i> Peak Green Now</span>` : ''}
            ${isSnowPrime ? `<span class="tag-badge tag-snow"><i class="fa-regular fa-snowflake"></i> Snow Season</span>` : ''}
          </div>
        </div>

        <!-- Footer / Best Months & Action -->
        <div class="pt-3 border-t border-[rgba(82,183,136,0.15)] flex items-center justify-between text-xs text-[#95a59c]">
          <div class="flex items-center gap-1.5">
            <i class="fa-regular fa-calendar-check text-[#74c69d]"></i>
            <span class="font-medium text-white">${trek.bestMonths.slice(0, 4).join(", ")}</span>
          </div>
          <span class="text-[#52b788] font-bold group-hover:translate-x-1 transition flex items-center gap-1">
            Full Itinerary & Transport <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </span>
        </div>
      </div>
    `;
  }).join("");
}

function getDiffClass(diff) {
  const d = diff.toLowerCase();
  if (d.includes("easy")) return "diff-easy";
  if (d.includes("moderate")) return "diff-moderate";
  if (d.includes("difficult")) return "diff-difficult";
  return "diff-challenging";
}

function getVibeClass(vibe) {
  if (vibe === "Bhutan Kingdom") return "tag-bhutan";
  if (vibe === "Lush Green") return "tag-lush";
  if (vibe === "Moderate Snow") return "tag-snow";
  if (vibe === "Panch Kedar") return "tag-panch";
  if (vibe === "Sahyadri Fort") return "tag-fort";
  if (vibe === "High Altitude") return "tag-altitude";
  return "tag-lush";
}

function resetAllFilters() {
  state.selectedRegion = "all";
  state.selectedVibe = "all";
  state.selectedDifficulty = "all";
  state.selectedMonth = "all";
  state.searchQuery = "";

  document.querySelectorAll("[data-filter-region]").forEach(b => b.classList.toggle("active", b.dataset.filterRegion === "all"));
  document.querySelectorAll("[data-filter-vibe]").forEach(b => b.classList.toggle("active", b.dataset.filterVibe === "all"));
  document.querySelectorAll(".month-pill").forEach(p => p.classList.toggle("active", p.dataset.month === "all"));

  const searchInput = document.getElementById("trek-search");
  if (searchInput) searchInput.value = "";
  const diffSelect = document.getElementById("diff-select");
  if (diffSelect) diffSelect.value = "all";

  renderTrekCards();
  updateMapMarkers();
  focusMapOnRegion("all");
}

// ===================================================
// 4. LEAFLET INTERACTIVE EXPLORER MAP & BHUTAN VIEW
// ===================================================
function initExplorerMap() {
  const mapEl = document.getElementById("explorer-map");
  if (!mapEl || typeof L === "undefined") return;

  state.map = L.map("explorer-map", {
    center: [27.5, 90.4],
    zoom: 7,
    minZoom: 4,
    maxZoom: 14,
    scrollWheelZoom: false
  });

  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 19
  }).addTo(state.map);

  document.querySelectorAll("[data-map-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-map-preset]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const preset = btn.dataset.mapPreset;
      focusMapOnRegion(preset);
    });
  });

  updateMapMarkers();
}

function focusMapOnRegion(region) {
  if (!state.map) return;
  const presets = {
    all: { center: [24.0, 83.0], zoom: 5 },
    bhutan: { center: [27.5100, 90.4336], zoom: 8 },
    north: { center: [31.0, 78.5], zoom: 7 },
    northeast: { center: [26.0, 92.5], zoom: 7 },
    sahyadri: { center: [19.0, 73.8], zoom: 8 },
    south: { center: [12.5, 76.0], zoom: 7 },
    nepal: { center: [28.2, 84.5], zoom: 7 },
    spiti: { center: [32.5, 77.8], zoom: 7 },
    rajasthan: { center: [26.5, 75.0], zoom: 7 }
  };
  const target = presets[region] || presets.all;
  state.map.flyTo(target.center, target.zoom, { duration: 1.2 });
}

function updateMapMarkers() {
  if (!state.map || typeof L === "undefined") return;

  state.mapMarkers.forEach(m => state.map.removeLayer(m));
  state.mapMarkers = [];

  const filtered = filterTreks();

  filtered.forEach(trek => {
    if (!trek.lat || !trek.lng) return;

    let pinClass = "pin-lush";
    let iconHtml = '<i class="fa-solid fa-leaf"></i>';

    if (trek.region === "Bhutan") {
      pinClass = "pin-bhutan";
      iconHtml = '<i class="fa-solid fa-dragon"></i>';
    } else if (trek.vibe.includes("Panch Kedar")) {
      pinClass = "pin-panch";
      iconHtml = '<i class="fa-solid fa-om"></i>';
    } else if (trek.vibe.includes("Moderate Snow")) {
      pinClass = "pin-snow";
      iconHtml = '<i class="fa-regular fa-snowflake"></i>';
    } else if (trek.vibe.includes("Sahyadri Fort")) {
      pinClass = "pin-fort";
      iconHtml = '<i class="fa-solid fa-shield-halved"></i>';
    }

    const customIcon = L.divIcon({
      className: "custom-map-wrapper",
      html: `<div class="custom-map-pin ${pinClass}">${iconHtml}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });

    const marker = L.marker([trek.lat, trek.lng], { icon: customIcon });

    const popupHtml = `
      <div style="min-width: 220px; font-family: 'Plus Jakarta Sans', sans-serif;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 4px;">
          <span style="font-size:10px; font-weight:700; color:#52b788; text-transform:uppercase;">${trek.region}</span>
          <span style="font-size:10px; font-weight:700; color:#f4a261;">${trek.altitude} m (${trek.altitudeFt} ft)</span>
        </div>
        <h4 style="font-weight:800; font-size:13px; color:#ffffff; margin:0 0 4px 0;">${trek.name}</h4>
        <p style="font-size:11px; color:#95a59c; margin:0 0 8px 0; line-height:1.3;">${trek.subRegion}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:10px; color:#caf0f8; margin-bottom:8px;">
          <span>⏱️ ${trek.durationDays} Days</span>
          <span>🛡️ Safety: ${trek.safetyScore}/5</span>
        </div>
        <button onclick="openTrekModal('${trek.id}')" style="width:100%; padding:6px 10px; border-radius:8px; background:#2d6a4f; color:#ffffff; font-size:11px; font-weight:700; border:none; cursor:pointer; transition:0.2s;">
          View Full Day-by-Day Plan
        </button>
      </div>
    `;

    marker.bindPopup(popupHtml);
    marker.addTo(state.map);
    state.mapMarkers.push(marker);
  });
}

// ===================================================
// 5. DYNAMIC PER-TREK PACKING GENERATOR
// ===================================================
function getDynamicPackingListForTrek(trek) {
  // Baseline Essentials (Present for every trek, tailored to duration/terrain)
  const isMultiDay = trek.durationDays > 1;
  const isDayTrek = trek.durationDays === 1;

  const baselineItems = [
    {
      id: "base_rucksack",
      name: isMultiDay ? `Main Rucksack (50L-70L with internal frame & rain cover)` : `Daypack (20L-30L with rain cover)`,
      weight: isMultiDay ? "1.8 kg" : "0.6 kg",
      category: "🎒 Baseline Carrying Gear",
      essential: true
    },
    {
      id: "base_sleeping",
      name: trek.altitude > 3500 || trek.vibe.includes("Moderate Snow") 
            ? `Sub-Zero Sleeping Bag (-10°C to -20°C rated) + Insulated Mat` 
            : `3-Season Compact Sleeping Bag (0°C to 10°C) / Lightweight Liner`,
      weight: "1.4 kg",
      category: "⛺ Baseline Shelter & Sleep",
      essential: isMultiDay
    },
    {
      id: "base_shelter",
      name: trek.trailhead.includes("Tea House") || trek.region === "Bhutan"
            ? `Confirmed Lodge / Dzongkhag / Tea House Booking Voucher`
            : `4-Season Double-Wall Alpine Tent (Waterproof 3000mm hydrostatic head)`,
      weight: "2.2 kg",
      category: "⛺ Baseline Shelter & Sleep",
      essential: isMultiDay
    },
    {
      id: "base_poles",
      name: "Pair of 3-Section Collapsible Trekking Poles (with rubber feet & snow baskets)",
      weight: "0.5 kg",
      category: "🥾 Baseline Trail Essentials",
      essential: true
    },
    {
      id: "base_headlamp",
      name: "LED Headlamp (300+ Lumens) with red night mode & extra AAA batteries",
      weight: "0.12 kg",
      category: "💡 Baseline Tech & Safety",
      essential: true
    },
    {
      id: "base_firstaid",
      name: "Expedition First Aid Kit (ORS, Paracetamol 650mg, Bandages, Blister pads, Move spray, Antiseptic)",
      weight: "0.35 kg",
      category: "💊 Baseline Medical Essentials",
      essential: true
    },
    {
      id: "base_hydration",
      name: trek.altitude > 3000 || trek.vibe.includes("Moderate Snow")
            ? `Insulated Thermos Vacuum Flask 1L (prevents freezing) + 1L Wide-Mouth Bottle`
            : `2L Hydration Water Bladder + 1L Backup Bottle`,
      weight: "0.55 kg",
      category: "💧 Baseline Hydration",
      essential: true
    }
  ];

  // Specialized Gear Computed Dynamically for this exact Trek
  const specializedItems = [];

  // 1. Snow & High-Altitude Requirements
  if (trek.altitude >= 3500 || trek.vibe.includes("Moderate Snow") || (trek.snowMonths && trek.snowMonths.length > 0)) {
    specializedItems.push(
      { id: "spec_microspikes", name: "Steel Microspikes / Anti-Slip Crampons (mandatory for hard snow & icy ridges)", weight: "0.38 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_gaiters", name: "Waterproof Breathable Snow Gaiters (prevents deep snow entering boots)", weight: "0.22 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_down", name: "Heavy Down Parka with Insulated Hood (-10°C to -20°C certified)", weight: "0.85 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_glacier_glass", name: "Category 4 Glacier UV400 Sunglasses with side shields (prevents snow blindness)", weight: "0.06 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_balaclava", name: "Fleece Windproof Balaclava + Thermal Neck Gaiter Buff", weight: "0.1 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_ski_gloves", name: "Waterproof Ski Mittens + Inner Touchscreen Thermal Fleece Liners", weight: "0.25 kg", category: "❄️ Alpine Snow & Ice Gear", essential: true },
      { id: "spec_diamox", name: "Diamox (Acetazolamide 250mg) + Finger Pulse Oximeter", weight: "0.08 kg", category: "💊 High Altitude Physiology", essential: true }
    );
  }

  // 2. Sahyadri Forts, Basalt Stairs & Technical Climbing
  if (trek.region === "Maharashtra (Sahyadris)" || trek.vibe.includes("Sahyadri Fort")) {
    specializedItems.push(
      { id: "spec_rock_shoes", name: "High-Friction Soft-Rubber Sole Trekking Boots (maximum grip on wet basalt rock)", weight: "1.1 kg", category: "🏰 Sahyadri Rock & Fort Gear", essential: true },
      { id: "spec_rock_gloves", name: "Rough-Grip Climbing/Cycling Gloves (for carved rock notches & iron ladders)", weight: "0.1 kg", category: "🏰 Sahyadri Rock & Fort Gear", essential: true },
      { id: "spec_climb_helmet", name: "Lightweight Climbing Helmet (vital protection against loose falling scree/stones)", weight: "0.3 kg", category: "🏰 Sahyadri Rock & Fort Gear", essential: trek.difficulty.includes("Thrilling") || trek.difficulty.includes("Difficult") },
      { id: "spec_monsoon_poncho", name: "Full-Body Heavy-Duty Trekking Rain Poncho with Backpack Cover", weight: "0.35 kg", category: "🏰 Sahyadri Rock & Fort Gear", essential: true },
      { id: "spec_rescue_whistle", name: "Emergency Rescue High-Decibel Safety Whistle", weight: "0.02 kg", category: "🏰 Sahyadri Rock & Fort Gear", essential: true }
    );
  }

  // 3. Monsoon, Rainforests & Waterfalls (Meghalaya, Western Ghats, Tamhini)
  if (trek.region === "Northeast India" || trek.region === "South India" || trek.vibe.includes("Lush Green") || trek.vibe.includes("Waterfall")) {
    specializedItems.push(
      { id: "spec_leech_socks", name: "Knee-High Cotton Leech Socks + Salt / Tobacco spray", weight: "0.15 kg", category: "🌿 Rainforest & Monsoon Defense", essential: true },
      { id: "spec_drysacks", name: "Set of 3 Waterproof Roll-Top Dry Sacks (keeps sleeping clothes & electronics bone dry)", weight: "0.18 kg", category: "🌿 Rainforest & Monsoon Defense", essential: true },
      { id: "spec_quickdry", name: "Quick-Dry Moisture-Wicking Synthetic Trek Pants (strictly no heavy cotton jeans)", weight: "0.4 kg", category: "🌿 Rainforest & Monsoon Defense", essential: true },
      { id: "spec_phone_pouch", name: "IPX8 Certified Waterproof Floating Phone Pouch & Power Bank Seal", weight: "0.08 kg", category: "🌿 Rainforest & Monsoon Defense", essential: true }
    );
  }

  // 4. Bhutan Kingdom & Sacred Pilgrimage Requirements
  if (trek.region === "Bhutan" || trek.vibe.includes("Panch Kedar") || trek.vibe.includes("Sacred")) {
    specializedItems.push(
      { id: "spec_temple_attire", name: "Modest Formal Temple Attire (full sleeves, covered knees & shoulders for sanctums)", weight: "0.35 kg", category: "🔱 Sacred Heritage & Permits", essential: true },
      { id: "spec_temple_socks", name: "Extra Thick Woollen Sanctum Socks (for cold stone temple floors where shoes are removed)", weight: "0.1 kg", category: "🔱 Sacred Heritage & Permits", essential: true },
      { id: "spec_permits_cash", name: "Original Government ID / Passport, SDF Permit Receipt, & Emergency Cash (no ATMs on trail)", weight: "0.05 kg", category: "🔱 Sacred Heritage & Permits", essential: true }
    );
  }

  // 5. Overnight Tent Camping Equipment (Where Allowed & Possible)
  if (trek.camping && trek.camping.allowed && trek.durationDays > 1) {
    specializedItems.push(
      { id: "camp_tent", name: "4-Season Double-Wall Alpine / Windproof Tent (Waterproof 3000mm+ hydrostatic head with ground tarp & stakes)", weight: "2.4 kg", category: "⛺ Overnight Tent Camping Gear", essential: true },
      { id: "camp_mat", name: "High-Insulation Camping Sleeping Pad (R-Value 3.5+ to block ground cold)", weight: "0.55 kg", category: "⛺ Overnight Tent Camping Gear", essential: true },
      { id: "camp_stove", name: "Compact Isobutane / Multi-Fuel Camp Stove & Titanium Mess Kit (where open fires are prohibited)", weight: "0.45 kg", category: "⛺ Overnight Tent Camping Gear", essential: true },
      { id: "camp_lantern", name: "LED Tent Lantern Diffuser / Ambient Campsite Light", weight: "0.15 kg", category: "⛺ Overnight Tent Camping Gear", essential: false }
    );
  }

  return [...baselineItems, ...specializedItems];
}

// ===================================================
// 6. MULTI-HUB TRANSIT ENGINE UI (Ex-Delhi, Ex-Jaipur, Ex-Hyd)
// ===================================================
function renderTransitSection(trek) {
  const container = document.getElementById("modal-transit-container");
  if (!container || typeof TRANSIT_ENGINE === "undefined") return;

  const routes = TRANSIT_ENGINE.getRoutes(trek, state.activeOrigin);
  const originInfo = TRANSIT_ENGINE.origins[state.activeOrigin];

  container.innerHTML = `
    <div class="p-5 rounded-2xl bg-[rgba(8,19,14,0.85)] border border-[rgba(82,183,136,0.3)] shadow-xl">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[rgba(82,183,136,0.18)]">
        <div>
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#f4a261] block">Door-to-Trailhead Logistics</span>
          <h4 class="text-base font-extrabold text-white flex items-center gap-2">
            <i class="fa-solid fa-route text-[#52b788]"></i> Transport Routes (${originInfo.name} ➔ ${trek.trailhead})
          </h4>
        </div>

        <!-- Origin Selector Tabs -->
        <div class="inline-flex p-1 rounded-xl bg-[rgba(16,35,26,0.9)] border border-[rgba(82,183,136,0.25)]">
          <button onclick="setTransitOrigin('delhi')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${state.activeOrigin === 'delhi' ? 'bg-[#52b788] text-[#08130e]' : 'text-[#95a59c] hover:text-white'}">
            Ex-Delhi
          </button>
          <button onclick="setTransitOrigin('jaipur')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${state.activeOrigin === 'jaipur' ? 'bg-[#52b788] text-[#08130e]' : 'text-[#95a59c] hover:text-white'}">
            Ex-Jaipur
          </button>
          <button onclick="setTransitOrigin('hyderabad')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${state.activeOrigin === 'hyderabad' ? 'bg-[#52b788] text-[#08130e]' : 'text-[#95a59c] hover:text-white'}">
            Ex-Hyderabad
          </button>
        </div>
      </div>

      <!-- 3 Transport Pillars: Flight, Train, Bus/Road -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        
        <!-- Flight Option -->
        <div class="p-4 rounded-xl bg-[rgba(16,35,26,0.6)] border border-[rgba(82,183,136,0.2)] flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[rgba(202,240,248,0.15)] text-[#caf0f8]">
                <i class="fa-solid fa-plane-departure text-[9px]"></i> By Flight
              </span>
              <span class="text-[10px] font-bold text-[#74c69d]">${routes.flight.duration}</span>
            </div>
            <h5 class="font-bold text-white text-xs mb-1">${routes.flight.title}</h5>
            <p class="text-[11px] text-[#95a59c] leading-relaxed mb-3">${routes.flight.desc}</p>
          </div>
          <div class="pt-2 border-t border-[rgba(82,183,136,0.15)] text-[10px] text-[#f4a261]">
            <i class="fa-solid fa-taxi mr-1"></i> <strong>Last Mile:</strong> ${routes.flight.connection}
          </div>
        </div>

        <!-- Train Option -->
        <div class="p-4 rounded-xl bg-[rgba(16,35,26,0.6)] border border-[rgba(82,183,136,0.2)] flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[rgba(244,162,97,0.15)] text-[#f4a261]">
                <i class="fa-solid fa-train text-[9px]"></i> By Train
              </span>
              <span class="text-[10px] font-bold text-[#74c69d]">${routes.train.duration}</span>
            </div>
            <h5 class="font-bold text-white text-xs mb-1">${routes.train.title}</h5>
            <p class="text-[11px] text-[#95a59c] leading-relaxed mb-3">${routes.train.desc}</p>
          </div>
          <div class="pt-2 border-t border-[rgba(82,183,136,0.15)] text-[10px] text-[#f4a261]">
            <i class="fa-solid fa-bus mr-1"></i> <strong>Station Leg:</strong> ${routes.train.connection}
          </div>
        </div>

        <!-- Bus / Road Option -->
        <div class="p-4 rounded-xl bg-[rgba(16,35,26,0.6)] border border-[rgba(82,183,136,0.2)] flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[rgba(82,183,136,0.15)] text-[#52b788]">
                <i class="fa-solid fa-bus-simple text-[9px]"></i> Bus / Road
              </span>
              <span class="text-[10px] font-bold text-[#74c69d]">${routes.bus.duration}</span>
            </div>
            <h5 class="font-bold text-white text-xs mb-1">${routes.bus.title}</h5>
            <p class="text-[11px] text-[#95a59c] leading-relaxed mb-3">${routes.bus.desc}</p>
          </div>
          <div class="pt-2 border-t border-[rgba(82,183,136,0.15)] text-[10px] text-[#f4a261]">
            <i class="fa-solid fa-mountain mr-1"></i> <strong>Mountain Cab:</strong> ${routes.bus.connection}
          </div>
        </div>

      </div>
    </div>
  `;
}

function setTransitOrigin(origin) {
  state.activeOrigin = origin;
  if (state.activeTrekModal) {
    renderTransitSection(state.activeTrekModal);
    updateDossierOriginDisplay();
  }
}

function updateDossierOriginDisplay() {
  const badge = document.getElementById("modal-dossier-origin-badge");
  const text = document.getElementById("modal-dossier-origin-text");
  const names = { delhi: "Ex-Delhi", jaipur: "Ex-Jaipur", hyderabad: "Ex-Hyderabad" };
  const label = names[state.activeOrigin] || "Ex-Delhi";
  if (badge) badge.textContent = label;
  if (text) text.textContent = label;
}

// ===================================================
// 7. DYNAMIC PER-TREK PACKING UI
// ===================================================
function renderDynamicTrekPacking(trek) {
  const container = document.getElementById("modal-dynamic-packing-container");
  if (!container) return;

  const storageKey = `trek_pack_${trek.id}`;
  const customStorageKey = `trek_pack_custom_${trek.id}`;

  const savedChecked = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
  const savedCustom = JSON.parse(localStorage.getItem(customStorageKey) || "[]");

  state.activeTrekPackingChecked = savedChecked;
  state.activeTrekCustomItems = savedCustom;

  const allItems = getDynamicPackingListForTrek(trek).concat(savedCustom);
  const total = allItems.length;
  const packed = allItems.filter(i => savedChecked.has(i.id)).length;
  const percent = total > 0 ? Math.round((packed / total) * 100) : 0;

  // Group by category
  const categories = {};
  allItems.forEach(item => {
    if (!categories[item.category]) categories[item.category] = [];
    categories[item.category].push(item);
  });

  container.innerHTML = `
    <div class="p-5 rounded-2xl bg-[rgba(8,19,14,0.85)] border border-[rgba(82,183,136,0.3)] shadow-xl">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[rgba(82,183,136,0.18)]">
        <div>
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#52b788] block">Trail-Tailored Gear System</span>
          <h4 class="text-base font-extrabold text-white flex items-center gap-2">
            <i class="fa-solid fa-list-check text-[#74c69d]"></i> Dynamic Packing Checklist for ${trek.name}
          </h4>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-xs font-bold text-[#f4a261]">${packed} / ${total} Packed (${percent}%)</span>
          <button onclick="resetTrekPacking('${trek.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[rgba(231,76,60,0.15)] text-[#e74c3c] hover:bg-[rgba(231,76,60,0.25)] transition">
            Reset List
          </button>
        </div>
      </div>

      <!-- Live Trek Packing Progress Bar -->
      <div class="w-full h-2 rounded-full bg-[rgba(16,35,26,0.9)] overflow-hidden mb-5">
        <div class="h-full bg-gradient-to-r from-[#2d6a4f] via-[#52b788] to-[#f4a261] transition-all duration-300" style="width: ${percent}%"></div>
      </div>

      <!-- Categories & Checkboxes -->
      <div class="space-y-4">
        ${Object.entries(categories).map(([catName, items]) => `
          <div>
            <h5 class="font-extrabold text-xs text-white uppercase tracking-wider mb-2 flex items-center gap-1.5 text-[#caf0f8]">
              ${catName}
            </h5>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
              ${items.map(item => {
                const isChecked = savedChecked.has(item.id);
                return `
                  <label class="flex items-start gap-2.5 p-2 rounded-xl transition cursor-pointer select-none ${isChecked ? 'bg-[rgba(82,183,136,0.08)] opacity-60' : 'bg-[rgba(16,35,26,0.6)] hover:bg-[rgba(22,49,36,0.5)]'} border border-[rgba(82,183,136,0.15)]">
                    <input type="checkbox" class="custom-checkbox mt-0.5" 
                      ${isChecked ? 'checked' : ''} 
                      onchange="toggleTrekChecklistItem('${trek.id}', '${item.id}')" />
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-1.5">
                        <span class="text-xs font-semibold text-white ${isChecked ? 'line-through text-[#63776d]' : ''}">
                          ${item.name}
                        </span>
                        ${item.essential ? `<span class="text-[8px] px-1.5 py-0.2 rounded bg-[rgba(244,162,97,0.2)] text-[#f4a261] font-bold uppercase">Must</span>` : ''}
                      </div>
                      <span class="text-[10px] text-[#63776d] block">${item.weight}</span>
                    </div>
                  </label>
                `;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>

      <!-- Add Custom Item Input -->
      <form onsubmit="addCustomItemToTrek(event, '${trek.id}')" class="flex gap-2 mt-4 pt-3 border-t border-[rgba(82,183,136,0.15)]">
        <input type="text" id="trek-custom-item-input" placeholder="Add custom gear for this trek (e.g. Action camera, blister balm, journal)..." 
          class="flex-1 px-3 py-1.5 rounded-xl bg-[rgba(8,19,14,0.7)] border border-[rgba(82,183,136,0.25)] text-xs text-white focus:outline-none focus:border-[#52b788]" />
        <button type="submit" class="px-4 py-1.5 rounded-xl bg-[#2d6a4f] hover:bg-[#52b788] text-white text-xs font-bold transition">
          Add
        </button>
      </form>
    </div>
  `;
}

function toggleTrekChecklistItem(trekId, itemId) {
  const storageKey = `trek_pack_${trekId}`;
  if (state.activeTrekPackingChecked.has(itemId)) {
    state.activeTrekPackingChecked.delete(itemId);
  } else {
    state.activeTrekPackingChecked.add(itemId);
  }
  localStorage.setItem(storageKey, JSON.stringify(Array.from(state.activeTrekPackingChecked)));
  if (state.activeTrekModal) {
    renderDynamicTrekPacking(state.activeTrekModal);
  }
}

function addCustomItemToTrek(e, trekId) {
  e.preventDefault();
  const input = document.getElementById("trek-custom-item-input");
  const name = input.value.trim();
  if (!name) return;

  const newItem = {
    id: `custom_${Date.now()}`,
    name: name,
    weight: "~0.2 kg",
    category: "⭐ Personal Custom Gear",
    essential: false
  };

  const customStorageKey = `trek_pack_custom_${trekId}`;
  state.activeTrekCustomItems.push(newItem);
  localStorage.setItem(customStorageKey, JSON.stringify(state.activeTrekCustomItems));

  input.value = "";
  if (state.activeTrekModal) {
    renderDynamicTrekPacking(state.activeTrekModal);
  }
}

function resetTrekPacking(trekId) {
  if (confirm("Reset packed items for this trek?")) {
    localStorage.removeItem(`trek_pack_${trekId}`);
    localStorage.removeItem(`trek_pack_custom_${trekId}`);
    if (state.activeTrekModal) {
      renderDynamicTrekPacking(state.activeTrekModal);
    }
  }
}

// ===================================================
// 8. DUAL ELEVATION PROFILE IN METERS (m) AND FEET (ft)
// ===================================================
function drawElevationProfile(profileData) {
  const canvas = document.getElementById("elevation-canvas");
  if (!canvas || !profileData || profileData.length < 2) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = 180 * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = 180;

  ctx.clearRect(0, 0, width, height);

  const minAlt = Math.min(...profileData) * 0.85;
  const maxAlt = Math.max(...profileData) * 1.15;

  const points = profileData.map((alt, idx) => ({
    x: (idx / (profileData.length - 1)) * (width - 70) + 35,
    y: height - 35 - ((alt - minAlt) / (maxAlt - minAlt)) * (height - 70),
    altM: alt,
    altFt: Math.round(alt * 3.28084)
  }));

  // Gradient Mountain Fill
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "rgba(82, 183, 136, 0.45)");
  gradient.addColorStop(1, "rgba(8, 19, 14, 0.05)");

  ctx.beginPath();
  ctx.moveTo(points[0].x, height - 15);
  ctx.lineTo(points[0].x, points[0].y);

  for (let i = 0; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
  }
  ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  ctx.lineTo(points[points.length - 1].x, height - 15);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Mountain Ridge Stroke
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) / 2;
    const yc = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
  }
  ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  ctx.strokeStyle = "#52b788";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dual Labels at Every Waypoint (Meters & Feet)
  points.forEach((pt, idx) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = idx === 0 || idx === points.length - 1 ? "#74c69d" : "#f4a261";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#08130e";
    ctx.stroke();

    // Altitude in Meters (Top)
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px Plus Jakarta Sans";
    ctx.textAlign = "center";
    ctx.fillText(`${pt.altM} m`, pt.x, pt.y - 14);

    // Altitude in Feet (Bottom)
    ctx.fillStyle = "#f4a261";
    ctx.font = "bold 9px Plus Jakarta Sans";
    ctx.fillText(`${pt.altFt.toLocaleString()} ft`, pt.x, pt.y - 4);
  });
}

// Generate Offscreen High-Res Clean PNG for A4 Print Dossier
function getElevationChartImage(profileData) {
  if (!profileData || profileData.length < 2) return "";
  try {
    const offscreen = document.createElement("canvas");
    offscreen.width = 760;
    offscreen.height = 180;
    const ctx = offscreen.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 760, 180);

    const minAlt = Math.min(...profileData) * 0.85;
    const maxAlt = Math.max(...profileData) * 1.15;
    const width = 760;
    const height = 180;

    const points = profileData.map((alt, idx) => ({
      x: (idx / (profileData.length - 1)) * (width - 80) + 40,
      y: height - 35 - ((alt - minAlt) / (maxAlt - minAlt)) * (height - 65),
      altM: alt,
      altFt: Math.round(alt * 3.28084)
    }));

    // Soft Green Mountain Gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(45, 106, 79, 0.35)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0.05)");

    ctx.beginPath();
    ctx.moveTo(points[0].x, height - 15);
    ctx.lineTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.lineTo(points[points.length - 1].x, height - 15);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Sharp Mountain Crest
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dual Metric Waypoint Markers (Meters & Feet)
    points.forEach((pt, idx) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#2d6a4f";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Meters
      ctx.fillStyle = "#0b1a13";
      ctx.font = "bold 9px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${pt.altM} m`, pt.x, pt.y - 10);

      // Feet
      ctx.fillStyle = "#b45309";
      ctx.font = "bold 8px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${pt.altFt.toLocaleString()} ft`, pt.x, pt.y + 12);
    });

    return offscreen.toDataURL("image/png");
  } catch (err) {
    console.error("Canvas export error:", err);
    return "";
  }
}

// Render Overnight Tent Camping Section in Modal
function renderCampingSection(trek) {
  const container = document.getElementById("modal-camping-container");
  if (!container) return;

  const camping = trek.camping || {
    allowed: trek.durationDays > 1,
    status: "Allowed",
    badge: "⛺ Tent Camping Allowed",
    badgeClass: "bg-[#52b788]/20 text-[#52b788] border-[#52b788]/40",
    campsite: `Designated campsite clearings along the route and at ${trek.trailhead}.`,
    rules: "Leave No Trace; pitch on durable rock/gravel rather than virgin vegetation."
  };

  container.innerHTML = `
    <div class="p-4 rounded-2xl bg-[rgba(8,19,14,0.85)] border border-[rgba(82,183,136,0.3)] shadow-xl">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-[rgba(82,183,136,0.18)]">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-[rgba(82,183,136,0.2)] text-[#52b788] flex items-center justify-center text-xs">
            <i class="fa-solid fa-campground"></i>
          </div>
          <div>
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-white">Overnight Tent Camping & Campsite Guide</h4>
            <span class="text-[11px] text-[#95a59c]">Verified regulations across National Parks, Forest Reserves & High Meadows</span>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-md text-xs font-bold border ${camping.badgeClass}">
          ${camping.badge}
        </span>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-[rgba(16,35,26,0.6)] border border-[rgba(82,183,136,0.15)]">
          <span class="text-[10px] font-bold uppercase text-[#74c69d] block mb-1">
            <i class="fa-solid fa-map-location-dot mr-1"></i> Designated Pitching Sites:
          </span>
          <p class="text-[11px] text-[#d8f3dc] leading-relaxed">${camping.campsite}</p>
        </div>
        <div class="p-3 rounded-xl bg-[rgba(16,35,26,0.6)] border border-[rgba(82,183,136,0.15)]">
          <span class="text-[10px] font-bold uppercase text-[#f4a261] block mb-1">
            <i class="fa-solid fa-shield-halved mr-1"></i> Campfire & Conservation Rules:
          </span>
          <p class="text-[11px] text-[#95a59c] leading-relaxed">${camping.rules}</p>
        </div>
      </div>
    </div>
  `;
}

// ===================================================
// 9. ITINERARY MODAL (Trek Details & Transit)
// ===================================================
function openTrekModal(trekId) {
  const trek = TREKS_DATABASE.find(t => t.id === trekId);
  if (!trek) return;

  state.activeTrekModal = trek;
  const modal = document.getElementById("itinerary-modal");
  const isSaved = state.savedTreks.has(trek.id);

  document.getElementById("modal-title").textContent = trek.name;
  document.getElementById("modal-sub").textContent = `${trek.subRegion}, ${trek.state} • ${trek.region}`;
  document.getElementById("modal-summary").textContent = trek.summary;
  document.getElementById("modal-scenic").textContent = trek.scenicHighlight;

  // Dual Altitude Stat
  document.getElementById("modal-alt").textContent = `${trek.altitude} m (${trek.altitudeFt.toLocaleString()} ft)`;
  document.getElementById("modal-duration").textContent = `${trek.durationDays} ${trek.durationDays === 1 ? 'Day' : 'Days'} (${trek.distanceKm} km)`;
  document.getElementById("modal-difficulty").textContent = trek.difficulty;
  document.getElementById("modal-safety").textContent = `${trek.safetyScore}/5 (AMS: ${trek.amsRisk})`;

  document.getElementById("modal-trailhead").textContent = trek.trailhead;
  document.getElementById("modal-hub").textContent = trek.nearestHub;
  document.getElementById("modal-water").textContent = trek.waterAvailability;
  document.getElementById("modal-network").textContent = trek.networkCoverage;

  // Best Months Badges
  const monthsContainer = document.getElementById("modal-months");
  monthsContainer.innerHTML = trek.bestMonths.map(m => `
    <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#1b4332] text-[#74c69d] border border-[rgba(82,183,136,0.3)]">${m}</span>
  `).join("");

  // Day-wise Itinerary
  const itineraryContainer = document.getElementById("modal-itinerary-list");
  itineraryContainer.innerHTML = trek.itinerary.map((day, idx) => `
    <div class="relative pl-7 pb-6 ${idx === trek.itinerary.length - 1 ? '' : 'border-l-2 border-[#2d6a4f]'} ml-3">
      <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#52b788] border-2 border-[#08130e] flex items-center justify-center">
        <span class="w-1.5 h-1.5 rounded-full bg-[#08130e]"></span>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
        <h4 class="font-bold text-white text-base">Day ${day.day}: ${day.title}</h4>
        <div class="flex items-center gap-2">
          ${day.alt ? `<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[rgba(202,240,248,0.1)] text-[#caf0f8] border border-[rgba(202,240,248,0.2)]"><i class="fa-solid fa-arrows-up-down text-[9px]"></i> ${day.alt}</span>` : ''}
          ${day.hours ? `<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[rgba(244,162,97,0.1)] text-[#f4a261] border border-[rgba(244,162,97,0.2)]"><i class="fa-regular fa-clock text-[9px]"></i> ${day.hours}</span>` : ''}
        </div>
      </div>
      <p class="text-xs text-[#95a59c] mb-2 leading-relaxed">${day.desc}</p>
      ${day.stay ? `<p class="text-xs text-[#74c69d] font-medium"><i class="fa-solid fa-campground mr-1"></i> Night Stay: ${day.stay} ${trek.camping && trek.camping.allowed && !day.stay.toLowerCase().includes('drive') && !day.stay.toLowerCase().includes('hotel') ? '<span class="text-[10px] text-[#52b788] font-bold ml-1.5 px-1.5 py-0.5 rounded bg-[rgba(82,183,136,0.15)] border border-[rgba(82,183,136,0.3)]">⛺ Tent Pitching Allowed</span>' : ''}</p>` : ''}
    </div>
  `).join("");

  // Save Trek Button in Modal
  const modalSaveBtn = document.getElementById("modal-save-btn");
  updateModalSaveButton(modalSaveBtn, isSaved);
  modalSaveBtn.onclick = () => {
    toggleSaveTrek(trek.id);
    updateModalSaveButton(modalSaveBtn, state.savedTreks.has(trek.id));
    renderTrekCards();
  };

  // Render Dual Elevation Profile (m & ft)
  drawElevationProfile(trek.elevationProfile);

  // Render Door-to-Trailhead Transport Route (Ex-Delhi / Ex-Jaipur / Ex-Hyd)
  renderTransitSection(trek);

  // Render Overnight Tent Camping Section
  renderCampingSection(trek);

  // Update Dossier Card Origin Text
  updateDossierOriginDisplay();

  // Render Dynamic Tailored Packing List
  renderDynamicTrekPacking(trek);

  // Show Modal
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  document.body.classList.add("modal-open");
}

function updateModalSaveButton(btn, isSaved) {
  if (isSaved) {
    btn.innerHTML = `<i class="fa-solid fa-bookmark mr-1.5"></i> Saved in Backpack`;
    btn.className = "px-4 py-2 rounded-xl text-xs font-bold bg-[#52b788] text-[#08130e] transition";
  } else {
    btn.innerHTML = `<i class="fa-regular fa-bookmark mr-1.5"></i> Add to Backpack`;
    btn.className = "px-4 py-2 rounded-xl text-xs font-bold bg-[#1b4332] hover:bg-[#2d6a4f] text-white border border-[rgba(82,183,136,0.3)] transition";
  }
}

function closeTrekModal() {
  const modal = document.getElementById("itinerary-modal");
  modal.classList.add("hidden");
  document.body.style.overflow = "auto";
  document.body.classList.remove("modal-open");
  state.activeTrekModal = null;
}

// ===================================================
// OFFICIAL A4 PRINTABLE EXPEDITION DOSSIER GENERATOR
// ===================================================
function generateTrekDossierHtml(trek, origin) {
  const originKey = origin || state.activeOrigin || "delhi";
  const originInfo = (typeof TRANSIT_ENGINE !== "undefined" && TRANSIT_ENGINE.origins[originKey]) 
    ? TRANSIT_ENGINE.origins[originKey] 
    : { name: "Ex-Delhi (DEL / NDLS)", code: "DEL" };
  const routes = (typeof TRANSIT_ENGINE !== "undefined")
    ? TRANSIT_ENGINE.getRoutes(trek, originKey)
    : {
        flight: { duration: "N/A", title: "Flight Route", desc: "Consult airline schedules", connection: "Airport taxi" },
        train: { duration: "N/A", title: "Train Route", desc: "Consult IRCTC schedules", connection: "Station taxi" },
        bus: { duration: "N/A", title: "Road Route", desc: "Interstate bus service", connection: "Shared cab" }
      };

  const elevationImgData = getElevationChartImage(trek.elevationProfile);

  const storageKey = `trek_pack_${trek.id}`;
  const customStorageKey = `trek_pack_custom_${trek.id}`;
  const savedChecked = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
  const savedCustom = JSON.parse(localStorage.getItem(customStorageKey) || "[]");
  const allPackItems = getDynamicPackingListForTrek(trek).concat(savedCustom);
  const totalItems = allPackItems.length;
  const packedItems = allPackItems.filter(i => savedChecked.has(i.id)).length;
  const packedPercent = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  // Group pack items by category
  const categories = {};
  allPackItems.forEach(item => {
    if (!categories[item.category]) categories[item.category] = [];
    categories[item.category].push(item);
  });

  const camping = trek.camping || {
    allowed: trek.durationDays > 1,
    status: "Allowed",
    badge: "⛺ Tent Camping Allowed",
    badgeClass: "badge-allowed",
    campsite: `Designated camping clearings along trail and at ${trek.trailhead}.`,
    rules: "Leave No Trace principles; pack out all non-biodegradable waste."
  };

  return `
    <div class="dossier-page">
      <!-- 1. Dossier Official Header -->
      <div class="dossier-header">
        <span class="dossier-kicker">TERRA HORIZON • OFFICIAL EXPEDITION DISPATCH & ROUTE DOSSIER</span>
        <h1 class="dossier-title">${trek.name}</h1>
        <div class="dossier-subtitle">
          ${trek.subRegion}, ${trek.state} • ${trek.region} • <strong>Grade:</strong> ${trek.difficulty} • <strong>Safety Rating:</strong> ${trek.safetyScore}/5 • <strong>AMS Risk:</strong> ${trek.amsRisk}
        </div>

        <div class="dossier-stats-pill">
          <div><strong>Summit Altitude</strong>${trek.altitude} m (${trek.altitudeFt.toLocaleString()} ft)</div>
          <div><strong>Total Duration</strong>${trek.durationDays} ${trek.durationDays === 1 ? 'Day' : 'Days'} (${trek.distanceKm} km)</div>
          <div><strong>Starting Trailhead</strong>${trek.trailhead}</div>
          <div><strong>Gateway Hub</strong>${trek.nearestHub}</div>
          <div><strong>Prime Season</strong>${trek.bestMonths.join(", ")}</div>
        </div>
      </div>

      <!-- 2. Overnight Tent Camping & Regulations -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">1. Overnight Tent Camping & Campsite Rules</h3>
          <span class="dossier-camping-badge ${camping.allowed ? 'badge-allowed' : 'badge-prohibited'}">
            ${camping.badge}
          </span>
        </div>
        <div class="dossier-camping-grid">
          <div>
            <strong>Designated Campsite Ground:</strong><br>
            ${camping.campsite}
          </div>
          <div>
            <strong>Campfire, Waste & Forest Regulations:</strong><br>
            ${camping.rules}
          </div>
        </div>
      </div>

      <!-- 3. Door-to-Trailhead Transport Route from Selected Origin -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">2. Door-to-Trailhead Transport Routes</h3>
          <span class="dossier-origin-badge">SELECTED ORIGIN: ${originInfo.name.toUpperCase()}</span>
        </div>
        <p class="dossier-transit-note">
          Full transit connection schedule originating from <strong>${originInfo.name}</strong> to ${trek.nearestHub} and onward mountain trailhead at <strong>${trek.trailhead}</strong>:
        </p>

        <div class="dossier-transit-grid">
          <!-- Flight -->
          <div class="dossier-transit-card">
            <div class="transit-type">✈️ By Flight (${routes.flight.duration})</div>
            <div class="transit-title">${routes.flight.title}</div>
            <div class="transit-desc">${routes.flight.desc}</div>
            <div class="transit-conn"><strong>Last Mile Transfer:</strong> ${routes.flight.connection}</div>
          </div>

          <!-- Train -->
          <div class="dossier-transit-card">
            <div class="transit-type">🚆 By Train (${routes.train.duration})</div>
            <div class="transit-title">${routes.train.title}</div>
            <div class="transit-desc">${routes.train.desc}</div>
            <div class="transit-conn"><strong>Station Leg:</strong> ${routes.train.connection}</div>
          </div>

          <!-- Bus / Road -->
          <div class="dossier-transit-card">
            <div class="transit-type">🚌 By Bus / Road (${routes.bus.duration})</div>
            <div class="transit-title">${routes.bus.title}</div>
            <div class="transit-desc">${routes.bus.desc}</div>
            <div class="transit-conn"><strong>Mountain Highway:</strong> ${routes.bus.connection}</div>
          </div>
        </div>
      </div>

      <!-- 4. Dual Elevation Profile Chart (Meters & Feet) -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">3. Trail Elevation Profile</h3>
          <span style="font-size:7.5pt; font-weight:700; color:#1b4332;">Dual Metric: Meters (m) & Feet (ft)</span>
        </div>
        ${elevationImgData ? `<img src="${elevationImgData}" alt="Elevation Chart" class="dossier-elevation-img" />` : ''}
        <div class="dossier-elevation-stages">
          <span>Trailhead: ${trek.elevationProfile[0]} m (${Math.round(trek.elevationProfile[0]*3.28084).toLocaleString()} ft)</span>
          <span>Max Summit: ${trek.altitude} m (${trek.altitudeFt.toLocaleString()} ft)</span>
          <span>Endpoint: ${trek.elevationProfile[trek.elevationProfile.length - 1]} m (${Math.round(trek.elevationProfile[trek.elevationProfile.length - 1]*3.28084).toLocaleString()} ft)</span>
        </div>
      </div>

      <!-- 5. Full Day-by-Day Expedition Itinerary -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">4. Full Day-by-Day Expedition Itinerary</h3>
          <span style="font-size:7.5pt; font-weight:700; color:#4b5563;">${trek.itinerary.length} Expedition Stages</span>
        </div>
        <div class="dossier-itinerary-timeline">
          ${trek.itinerary.map(day => `
            <div class="dossier-day-row">
              <div class="dossier-day-title">
                <span>Day ${day.day}: ${day.title}</span>
                <span class="dossier-day-meta">${day.alt ? day.alt : ''} ${day.hours ? '• ' + day.hours : ''}</span>
              </div>
              <p class="dossier-day-desc">${day.desc}</p>
              ${day.stay ? `<div class="dossier-day-stay">⛺ Night Camp / Stay: ${day.stay} ${trek.camping && trek.camping.allowed && !day.stay.toLowerCase().includes('drive') && !day.stay.toLowerCase().includes('hotel') ? '(Overnight Tent Pitching Allowed)' : ''}</div>` : ''}
            </div>
          `).join("")}
        </div>
      </div>

      <!-- 6. Trailhead Logistics & Quick Environment Stats -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">5. Trailhead Logistics & Connectivity</h3>
        </div>
        <div class="dossier-logistics-grid">
          <div><strong>Starting Trailhead:</strong> ${trek.trailhead}</div>
          <div><strong>Water Availability:</strong> ${trek.waterAvailability}</div>
          <div><strong>Mobile Network:</strong> ${trek.networkCoverage}</div>
          <div><strong>Scenic Highlight:</strong> ${trek.scenicHighlight}</div>
        </div>
      </div>

      <!-- 7. Dynamic Per-Trek Tailored Gear Checklist -->
      <div class="dossier-section">
        <div class="dossier-sec-header">
          <h3 class="dossier-sec-title">6. Dynamic Trail-Tailored Gear Checklist</h3>
          <span class="dossier-checklist-stats">${packedItems} / ${totalItems} Packed (${packedPercent}%)</span>
        </div>
        <p class="dossier-checklist-note">
          Baseline survival gear (rucksack, sleeping bag, tents, poles, medical) plus terrain-tailored gear for ${trek.region}:
        </p>

        <div class="dossier-checklist-grid">
          ${Object.entries(categories).map(([catName, items]) => `
            <div class="dossier-cat-block">
              <div class="dossier-cat-title">${catName}</div>
              ${items.map(item => {
                const isChecked = savedChecked.has(item.id);
                return `
                  <div class="dossier-item-row">
                    <span class="dossier-item-name">
                      <span class="${isChecked ? 'dossier-item-status-packed' : 'dossier-item-status-pending'}">${isChecked ? '☑ [PACKED]' : '☐ [PENDING]'}</span>
                      ${item.name}
                    </span>
                    <span class="dossier-item-weight">${item.weight}</span>
                  </div>
                `;
              }).join("")}
            </div>
          `).join("")}
        </div>
      </div>

      <!-- 8. Dossier Footer / Emergency Sign-Off -->
      <div class="dossier-footer">
        <div>
          <strong>AMS Golden Rule:</strong> Never ascend with symptoms of altitude sickness. Maintain steady hydration (3-4L/day). Descend immediately if ataxia or extreme breathlessness occurs.
        </div>
        <div>
          Dispatch for <strong>${trek.name}</strong> • Origin: <strong>${originInfo.name}</strong> • ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>
    </div>
  `;
}

// Print Trek Dossier Action
function printTrekDossier(trekId, origin) {
  let trek = null;
  if (trekId) {
    trek = TREKS_DATABASE.find(t => t.id === trekId);
  } else if (state.activeTrekModal) {
    trek = state.activeTrekModal;
  } else if (state.savedTreks.size > 0) {
    trek = TREKS_DATABASE.find(t => state.savedTreks.has(t.id));
  } else {
    trek = TREKS_DATABASE[0];
  }

  if (!trek) return;

  const originKey = origin || state.activeOrigin || "delhi";
  const root = document.getElementById("print-dossier-root");
  if (!root) return;

  root.innerHTML = generateTrekDossierHtml(trek, originKey);
  window.print();
}

// Background sync for Ctrl+P
function syncPrintDossier() {
  const trek = state.activeTrekModal || (state.savedTreks.size > 0 ? TREKS_DATABASE.find(t => state.savedTreks.has(t.id)) : TREKS_DATABASE[0]);
  if (!trek) return;
  const root = document.getElementById("print-dossier-root");
  if (root) {
    root.innerHTML = generateTrekDossierHtml(trek, state.activeOrigin || "delhi");
  }
}

function initModalListeners() {
  const modal = document.getElementById("itinerary-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  if (closeBtn) closeBtn.addEventListener("click", closeTrekModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeTrekModal();
  });

  const compareModal = document.getElementById("compare-modal");
  if (compareModal) {
    compareModal.addEventListener("click", (e) => {
      if (e.target === compareModal) closeCompareModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modal.classList.contains("hidden")) closeTrekModal();
      if (compareModal && !compareModal.classList.contains("hidden")) closeCompareModal();
    }
  });

  const printBtn = document.getElementById("modal-print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      printTrekDossier();
    });
  }

  window.addEventListener("beforeprint", syncPrintDossier);
}

// ===================================================
// 10. SIDE-BY-SIDE TREK COMPARISON TOOL
// ===================================================
function initComparisonTool() {
  const compareBtn = document.getElementById("open-compare-modal-btn");
  const clearCompareBtn = document.getElementById("clear-compare-btn");

  if (compareBtn) {
    compareBtn.addEventListener("click", () => {
      openCompareModal();
    });
  }

  if (clearCompareBtn) {
    clearCompareBtn.addEventListener("click", () => {
      state.compareList.clear();
      updateCompareDock();
      renderTrekCards();
    });
  }
}

function toggleCompareTrek(trekId) {
  if (state.compareList.has(trekId)) {
    state.compareList.delete(trekId);
  } else {
    if (state.compareList.size >= 3) {
      alert("You can compare up to 3 trails simultaneously. Remove one to add another.");
      return;
    }
    state.compareList.add(trekId);
  }
  updateCompareDock();
  renderTrekCards();
}

function updateCompareDock() {
  const dock = document.getElementById("compare-dock");
  const countEl = document.getElementById("compare-count");
  if (!dock || !countEl) return;

  const count = state.compareList.size;
  countEl.textContent = count;
  if (count > 0) {
    dock.classList.remove("translate-y-24", "opacity-0");
    dock.classList.add("translate-y-0", "opacity-100");
  } else {
    dock.classList.remove("translate-y-0", "opacity-100");
    dock.classList.add("translate-y-24", "opacity-0");
  }
}

function openCompareModal() {
  const modal = document.getElementById("compare-modal");
  const container = document.getElementById("compare-table-container");
  if (!modal || !container) return;

  const treks = TREKS_DATABASE.filter(t => state.compareList.has(t.id));
  if (treks.length < 1) {
    alert("Select at least 1 trek to compare.");
    return;
  }

  const maxAlt = Math.max(...treks.map(t => t.altitude));

  container.innerHTML = `
    <div class="grid grid-cols-${treks.length} gap-4">
      ${treks.map(trek => {
        const altPercent = Math.round((trek.altitude / Math.max(maxAlt, 5000)) * 100);
        return `
          <div class="p-5 rounded-xl bg-[rgba(8,19,14,0.85)] border border-[rgba(82,183,136,0.25)] flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="tag-badge ${getDiffClass(trek.difficulty)}">${trek.difficulty}</span>
                <button onclick="toggleCompareTrek('${trek.id}'); openCompareModal();" class="text-xs text-[#e74c3c] hover:underline">Remove</button>
              </div>
              <h4 class="font-extrabold text-lg text-white mb-1 leading-snug">${trek.name}</h4>
              <p class="text-xs text-[#95a59c] mb-4">${trek.subRegion}, ${trek.state}</p>

              <!-- Altitude Meter Dual -->
              <div class="mb-4">
                <div class="flex justify-between text-xs font-semibold mb-1">
                  <span class="text-[#caf0f8]">Max Altitude</span>
                  <span class="text-white font-bold">${trek.altitude} m (${trek.altitudeFt} ft)</span>
                </div>
                <div class="w-full h-2 rounded-full bg-[rgba(16,35,26,0.9)] overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-[#2d6a4f] to-[#74c69d]" style="width: ${altPercent}%"></div>
                </div>
              </div>

              <!-- Stats Rows -->
              <dl class="space-y-2 text-xs border-y border-[rgba(82,183,136,0.15)] py-3 my-3">
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">Duration:</dt>
                  <dd class="text-white font-bold">${trek.durationDays} Days (${trek.distanceKm} km)</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">Safety Score:</dt>
                  <dd class="text-[#f4a261] font-bold">${trek.safetyScore} / 5</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">AMS Risk:</dt>
                  <dd class="text-white font-bold">${trek.amsRisk}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">Best Months:</dt>
                  <dd class="text-[#74c69d] font-bold">${trek.bestMonths.join(", ")}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">Trailhead:</dt>
                  <dd class="text-white font-medium truncate max-w-[140px]" title="${trek.trailhead}">${trek.trailhead}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#95a59c]">Nearest Hub:</dt>
                  <dd class="text-white font-medium truncate max-w-[140px]" title="${trek.nearestHub}">${trek.nearestHub}</dd>
                </div>
              </dl>

              <p class="text-xs text-[#95a59c] line-clamp-3 mb-4 leading-relaxed">${trek.summary}</p>
            </div>

            <button onclick="closeCompareModal(); openTrekModal('${trek.id}');" class="w-full py-2.5 rounded-xl bg-[#2d6a4f] hover:bg-[#52b788] text-white text-xs font-bold transition">
              Open Complete Itinerary
            </button>
          </div>
        `;
      }).join("")}
    </div>
  `;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCompareModal() {
  const modal = document.getElementById("compare-modal");
  if (modal) modal.classList.add("hidden");
  document.body.style.overflow = "auto";
}

// ===================================================
// 11. HIGH-ALTITUDE AMS & ACCLIMATIZATION CALCULATOR
// ===================================================
function initAmsCalculator() {
  const form = document.getElementById("ams-calc-form");
  const trekSelect = document.getElementById("ams-trek-select");
  if (!form || !trekSelect) return;

  trekSelect.innerHTML = `<option value="">-- Choose from 101 Curated Peaks --</option>` +
    TREKS_DATABASE.map(t => `<option value="${t.id}">${t.name} (${t.altitude} m / ${t.altitudeFt} ft)</option>`).join("");

  trekSelect.addEventListener("change", (e) => {
    const trek = TREKS_DATABASE.find(t => t.id === e.target.value);
    if (trek) {
      document.getElementById("ams-target-alt").value = trek.altitude;
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    calculateAmsRisk();
  });
}

function calculateAmsRisk() {
  const startAlt = parseInt(document.getElementById("ams-start-alt").value) || 1500;
  const targetAlt = parseInt(document.getElementById("ams-target-alt").value) || 4000;
  const days = parseInt(document.getElementById("ams-days").value) || 4;

  const gain = Math.max(0, targetAlt - startAlt);
  const dailyGain = Math.round(gain / days);

  let risk = "Low";
  let badgeColor = "bg-[#2ecc71]";
  let advice = "Healthy gradual ascent. Maintain steady pace and drink 3-4L of water daily.";
  let restDays = Math.max(0, Math.floor((targetAlt - 2800) / 1000));

  if (targetAlt > 5000 || dailyGain > 800) {
    risk = "Severe";
    badgeColor = "bg-[#e74c3c]";
    advice = "Extremely rapid elevation ascent! Risk of HAPE / HACE. Mandatory acclimatization rest days required. Consult physician for Diamox protocol.";
  } else if (targetAlt > 3800 || dailyGain > 500) {
    risk = "Moderate to High";
    badgeColor = "bg-[#f39c12]";
    advice = "Significant altitude gain above the physiological threshold (3,000 m). Plan at least 1 full rest day at 3,200m–3,600m before summit push.";
  }

  const resultContainer = document.getElementById("ams-calc-result");
  if (!resultContainer) return;

  resultContainer.innerHTML = `
    <div class="p-4 rounded-xl bg-[rgba(8,19,14,0.9)] border border-[rgba(82,183,136,0.3)] mt-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs uppercase font-bold text-[#95a59c]">AMS Risk Assessment</span>
        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold text-white ${badgeColor}">${risk} Risk</span>
      </div>
      <div class="grid grid-cols-3 gap-2 my-2 text-center text-xs">
        <div class="p-2 rounded-lg bg-[rgba(16,35,26,0.6)]">
          <span class="block text-[10px] text-[#95a59c]">Total Gain</span>
          <span class="font-bold text-white">${gain} m (${Math.round(gain*3.28084)} ft)</span>
        </div>
        <div class="p-2 rounded-lg bg-[rgba(16,35,26,0.6)]">
          <span class="block text-[10px] text-[#95a59c]">Daily Gradient</span>
          <span class="font-bold text-[#caf0f8]">${dailyGain} m/day</span>
        </div>
        <div class="p-2 rounded-lg bg-[rgba(16,35,26,0.6)]">
          <span class="block text-[10px] text-[#95a59c]">Min Rest Days</span>
          <span class="font-bold text-[#f4a261]">${restDays} Day(s)</span>
        </div>
      </div>
      <p class="text-xs text-[#d8f3dc] mt-2 leading-relaxed">${advice}</p>
    </div>
  `;
}

// ===================================================
// 12. MY BACKPACK / SAVED EXPEDITION PLANNER
// ===================================================
function toggleSaveTrek(trekId) {
  if (state.savedTreks.has(trekId)) {
    state.savedTreks.delete(trekId);
  } else {
    state.savedTreks.add(trekId);
  }
  localStorage.setItem("my_saved_treks", JSON.stringify(Array.from(state.savedTreks)));
  updateBackpackBadge();
  renderBackpackDrawer();
}

function updateBackpackBadge() {
  const badge = document.getElementById("backpack-count-badge");
  if (badge) {
    const count = state.savedTreks.size;
    badge.textContent = count;
    badge.classList.toggle("hidden", count === 0);
  }
}

function toggleBackpackDrawer() {
  const drawer = document.getElementById("backpack-drawer");
  if (!drawer) return;
  const isHidden = drawer.classList.contains("translate-x-full");
  if (isHidden) {
    renderBackpackDrawer();
    drawer.classList.remove("translate-x-full");
  } else {
    drawer.classList.add("translate-x-full");
  }
}

function renderBackpackDrawer() {
  const container = document.getElementById("backpack-treks-list");
  const summaryEl = document.getElementById("backpack-summary");
  if (!container) return;

  const savedList = TREKS_DATABASE.filter(t => state.savedTreks.has(t.id));

  if (savedList.length === 0) {
    container.innerHTML = `
      <div class="py-16 text-center text-muted">
        <i class="fa-solid fa-person-hiking text-4xl mb-3 text-[#52b788] opacity-50"></i>
        <h4 class="font-bold text-white mb-1">Your Backpack is Empty</h4>
        <p class="text-xs text-[#95a59c] max-w-xs mx-auto">Click the bookmark icon on any peak or trail card to add it to your custom itinerary plan.</p>
      </div>
    `;
    if (summaryEl) summaryEl.innerHTML = "";
    return;
  }

  const totalDays = savedList.reduce((acc, t) => acc + t.durationDays, 0);
  const totalKm = savedList.reduce((acc, t) => acc + t.distanceKm, 0);
  const maxAlt = Math.max(...savedList.map(t => t.altitude));

  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[rgba(8,19,14,0.8)] border border-[rgba(82,183,136,0.2)] text-center text-xs mb-4">
        <div>
          <span class="block text-[10px] text-[#95a59c] uppercase">Total Days</span>
          <span class="font-bold text-[#74c69d] text-sm">${totalDays} Days</span>
        </div>
        <div class="border-x border-[rgba(82,183,136,0.2)]">
          <span class="block text-[10px] text-[#95a59c] uppercase">Total Distance</span>
          <span class="font-bold text-[#caf0f8] text-sm">${totalKm} km</span>
        </div>
        <div>
          <span class="block text-[10px] text-[#95a59c] uppercase">Highest Peak</span>
          <span class="font-bold text-[#f4a261] text-sm">${maxAlt} m</span>
        </div>
      </div>
    `;
  }

  container.innerHTML = savedList.map(trek => `
    <div class="p-3.5 rounded-xl bg-[rgba(16,35,26,0.8)] border border-[rgba(82,183,136,0.2)] mb-3 flex items-start justify-between gap-3">
      <div class="flex-1 cursor-pointer" onclick="openTrekModal('${trek.id}')">
        <h5 class="font-bold text-white text-sm hover:text-[#52b788] transition">${trek.name}</h5>
        <span class="text-[11px] text-[#95a59c] block">${trek.subRegion} • ${trek.altitude} m (${trek.altitudeFt} ft)</span>
        <div class="flex gap-2 mt-1">
          <span class="text-[10px] text-[#74c69d] font-semibold">${trek.durationDays} Days</span>
          <span class="text-[10px] text-[#f4a261] font-semibold">${trek.difficulty}</span>
        </div>
      </div>
      <button onclick="toggleSaveTrek('${trek.id}')" title="Remove" class="text-[#95a59c] hover:text-[#e74c3c] text-xs p-1">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    </div>
  `).join("");
}

// ===================================================
// 13. WEB AUDIO AMBIENT SOUNDSCAPE
// ===================================================
let audioCtx = null;
let noiseNode = null;
let filterNode = null;
let gainNode = null;

function initSoundscape() {
  const btn = document.getElementById("nature-sound-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (!state.audioPlaying) {
      startSoundscape();
      state.audioPlaying = true;
      btn.innerHTML = `<i class="fa-solid fa-volume-high text-[#52b788]"></i> Alpine Breeze <span class="w-2 h-2 rounded-full bg-[#52b788] animate-ping ml-1"></span>`;
      btn.classList.add("border-[#52b788]");
    } else {
      stopSoundscape();
      state.audioPlaying = false;
      btn.innerHTML = `<i class="fa-solid fa-volume-xmark text-[#95a59c]"></i> Ambient Sound`;
      btn.classList.remove("border-[#52b788]");
    }
  });
}

function startSoundscape() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx) audioCtx = new AudioContext();

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.04;
      b6 = white * 0.115926;
    }

    noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    filterNode = audioCtx.createBiquadFilter();
    filterNode.type = "lowpass";
    filterNode.frequency.setValueAtTime(320, audioCtx.currentTime);

    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filterNode.frequency);
    lfo.start();

    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);

    noiseNode.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    noiseNode.start();
  } catch (err) {
    console.warn("Web Audio ambient generation not supported in this environment:", err);
  }
}

function stopSoundscape() {
  if (noiseNode) {
    try {
      noiseNode.stop();
      noiseNode.disconnect();
    } catch (e) {}
    noiseNode = null;
  }
}
