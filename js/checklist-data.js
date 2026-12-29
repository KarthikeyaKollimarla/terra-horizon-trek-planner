/**
 * Interactive Trekking Packing Checklist Database
 * Covers Universal Essentials, Lush Green & Monsoon Trekking, Moderate Snow Alpine,
 * High Altitude Expeditions, and Sahyadri/South India Weekend Fort Treks.
 */

const CHECKLIST_CATEGORIES = [
  {
    id: "packs",
    name: "Backpacks & Carrying Gear",
    icon: "fa-hiking",
    items: [
      { id: "bp_main", name: "Main Rucksack / Backpack (50L-70L with internal frame)", weight: "1.8 kg", essential: true, modes: ["all", "snow", "altitude"] },
      { id: "bp_day", name: "Daypack (15L-25L) with rain cover for summit/side hikes", weight: "0.4 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "bp_cover", name: "Heavy-duty waterproof rain cover for main backpack", weight: "0.2 kg", essential: true, modes: ["all", "lush", "sahyadri"] },
      { id: "bp_dry", name: "Dry sacks / waterproof compression stuff sacks (3-pack)", weight: "0.15 kg", essential: false, modes: ["lush", "altitude"] },
      { id: "bp_poles", name: "Trekking poles (collapsible with rubber caps + snow baskets)", weight: "0.5 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] }
    ]
  },
  {
    id: "layering",
    name: "Clothing & Layering System",
    icon: "fa-tshirt",
    items: [
      { id: "cl_base", name: "Thermal base layer (Moisture-wicking top & bottom)", weight: "0.4 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "cl_tshirts", name: "Quick-dry synthetic full-sleeve trek t-shirts (3 pcs)", weight: "0.45 kg", essential: true, modes: ["all", "lush", "snow", "sahyadri"] },
      { id: "cl_pants", name: "Cargo / quick-dry convertible trek pants (2 pcs)", weight: "0.6 kg", essential: true, modes: ["all", "lush", "snow", "sahyadri"] },
      { id: "cl_fleece", name: "Mid-layer warm fleece jacket (200-300 GSM)", weight: "0.4 kg", essential: true, modes: ["all", "snow", "altitude"] },
      { id: "cl_down", name: "Down feather jacket (-5°C to -15°C rated with hood)", weight: "0.7 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "cl_wind", name: "Windproof & waterproof breathable hardshell jacket", weight: "0.5 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "cl_poncho", name: "Full-body trekking rain poncho with hood & backpack cover", weight: "0.35 kg", essential: true, modes: ["lush", "sahyadri"] },
      { id: "cl_buff", name: "Quick-dry neck gaiter / fleece buff / balaclava", weight: "0.08 kg", essential: true, modes: ["all", "snow", "altitude"] }
    ]
  },
  {
    id: "footwear",
    name: "Footwear, Socks & Traction",
    icon: "fa-shoe-prints",
    items: [
      { id: "ft_boots", name: "Waterproof trekking boots (Vibram / deep lugs, ankle support)", weight: "1.2 kg", essential: true, modes: ["all", "snow", "altitude", "lush"] },
      { id: "ft_spikes", name: "Microspikes / anti-slip crampons for hard-packed snow & ice", weight: "0.35 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "ft_gaiters", name: "Waterproof snow gaiters (prevents snow & mud entering boots)", weight: "0.25 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "ft_leech", name: "Leech socks (impregnated fabric for Western Ghats & Northeast)", weight: "0.15 kg", essential: true, modes: ["lush"] },
      { id: "ft_socks_w", name: "Merino wool thick hiking socks (3 pairs)", weight: "0.3 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "ft_socks_c", name: "Synthetic quick-dry anti-blister trek socks (3 pairs)", weight: "0.2 kg", essential: true, modes: ["all", "lush", "sahyadri"] },
      { id: "ft_camp", name: "Lightweight camp sandals / breathable trail floaters", weight: "0.3 kg", essential: false, modes: ["all", "lush", "sahyadri"] }
    ]
  },
  {
    id: "medical",
    name: "High Altitude & First Aid Kit",
    icon: "fa-briefcase-medical",
    items: [
      { id: "med_ams", name: "Diamox (Acetazolamide 250mg) for AMS prevention", weight: "0.05 kg", essential: true, modes: ["altitude", "snow"] },
      { id: "med_oximeter", name: "Finger pulse oximeter (monitors SpO2 & heart rate)", weight: "0.06 kg", essential: true, modes: ["altitude", "snow"] },
      { id: "med_ors", name: "Electral / ORS sachets (prevents dehydration)", weight: "0.2 kg", essential: true, modes: ["all", "lush", "sahyadri", "snow", "altitude"] },
      { id: "med_blister", name: "Compeed blister pads / zinc oxide medical tape", weight: "0.08 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "med_pain", name: "Pain relief spray / Volini gel & Paracetamol 650mg", weight: "0.12 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "med_antiseptic", name: "Betadine antiseptic cream, bandage & sterile cotton gauze", weight: "0.15 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "med_water_tab", name: "Water purification tablets (Chlorine/Silver tabs)", weight: "0.04 kg", essential: true, modes: ["all", "lush", "altitude", "sahyadri"] },
      { id: "med_motion", name: "Avomine / Ondansetron for mountain sickness & nausea", weight: "0.02 kg", essential: true, modes: ["all", "altitude"] },
      { id: "med_survival", name: "Emergency thermal foil blanket (Mylar survival sheet)", weight: "0.05 kg", essential: true, modes: ["all", "snow", "altitude"] }
    ]
  },
  {
    id: "optics_headgear",
    name: "Eye, Head & Hand Protection",
    icon: "fa-glasses",
    items: [
      { id: "opt_glacier", name: "UV 400 Cat 3 or 4 Glacier sunglasses (avoids snow blindness)", weight: "0.05 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "opt_sunhat", name: "Wide-brim sun protection hat with neck flap", weight: "0.08 kg", essential: true, modes: ["all", "lush", "sahyadri"] },
      { id: "opt_beanie", name: "Woollen fleece beanie / insulated winter cap", weight: "0.08 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "opt_gloves_inner", name: "Fleece liner touch-screen gloves", weight: "0.06 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "opt_gloves_outer", name: "Waterproof insulated ski gloves / mittens", weight: "0.2 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "opt_gloves_rock", name: "Rough grip cycling/rock gloves (for Sahyadri rock stairs)", weight: "0.1 kg", essential: false, modes: ["sahyadri"] }
    ]
  },
  {
    id: "hydration_nutrition",
    name: "Hydration & Trail Fuel",
    icon: "fa-tint",
    items: [
      { id: "hyd_flask", name: "Thermos insulated vacuum flask (1 Liter - holds hot water)", weight: "0.45 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "hyd_bladder", name: "Hydration water bladder (2 Liters) with insulated tube", weight: "0.2 kg", essential: false, modes: ["all", "lush", "sahyadri"] },
      { id: "hyd_bottle", name: "Wide-mouth BPA-free water bottle (1 Liter)", weight: "0.15 kg", essential: true, modes: ["all", "lush", "sahyadri"] },
      { id: "nut_bars", name: "Energy bars, peanut butter & chocolate bars (6 pcs)", weight: "0.4 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "nut_mix", name: "Trail mix (Almonds, cashews, raisins, apricots, figs)", weight: "0.4 kg", essential: true, modes: ["all", "snow", "altitude"] }
    ]
  },
  {
    id: "gadgets",
    name: "Illumination & Tech Gear",
    icon: "fa-bolt",
    items: [
      { id: "gad_headlamp", name: "LED Headlamp with red night mode (250+ lumens)", weight: "0.12 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "gad_cells", name: "Extra AAA batteries / charging cable for headlamp", weight: "0.06 kg", essential: true, modes: ["all", "snow", "altitude"] },
      { id: "gad_powerbank", name: "20,000 mAh Rugged power bank (cold drains phone batteries)", weight: "0.42 kg", essential: true, modes: ["all", "snow", "altitude", "lush"] },
      { id: "gad_whistle", name: "High decibel emergency safety whistle", weight: "0.02 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "gad_knife", name: "Swiss army knife / multi-tool", weight: "0.12 kg", essential: false, modes: ["all", "altitude"] }
    ]
  },
  {
    id: "toiletries",
    name: "Hygiene & Leave No Trace",
    icon: "fa-pump-soap",
    items: [
      { id: "toi_sunscreen", name: "SPF 50+ High UV mineral sunscreen & lip balm with SPF", weight: "0.1 kg", essential: true, modes: ["all", "snow", "altitude"] },
      { id: "toi_wipes", name: "Biodegradable wet wipes & paper soap strips", weight: "0.12 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "toi_sanitizer", name: "Alcohol hand sanitizer pocket spray", weight: "0.06 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "toi_towel", name: "Quick-dry microfiber camp towel", weight: "0.15 kg", essential: true, modes: ["all", "lush", "snow", "sahyadri"] },
      { id: "toi_bag", name: "Ziplock waste zip bag (for carrying all own plastic garbage)", weight: "0.02 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] }
    ]
  },
  {
    id: "documents",
    name: "Documents, Identity & Permits",
    icon: "fa-id-card",
    items: [
      { id: "doc_id", name: "Government Photo ID (Original Aadhaar / Passport)", weight: "0.05 kg", essential: true, modes: ["all", "lush", "snow", "altitude", "sahyadri"] },
      { id: "doc_copies", name: "Photocopies of ID + 4 Passport size photographs", weight: "0.02 kg", essential: true, modes: ["all", "snow", "altitude"] },
      { id: "doc_med", name: "Medical certificate signed by MBBS physician", weight: "0.02 kg", essential: true, modes: ["snow", "altitude"] },
      { id: "doc_permit", name: "Inner Line Permit / Forest Department entry pass", weight: "0.02 kg", essential: true, modes: ["all", "lush", "snow", "altitude"] },
      { id: "doc_cash", name: "Emergency cash (₹3,000 - ₹5,000 in small denominations, no ATMs)", weight: "0.05 kg", essential: true, modes: ["all", "snow", "altitude", "lush", "sahyadri"] }
    ]
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CHECKLIST_CATEGORIES };
}
