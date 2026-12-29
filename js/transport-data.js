/**
 * Multi-Hub Transport Engine (Ex-Delhi, Ex-Jaipur, Ex-Hyderabad)
 * Generates tailored Door-to-Trailhead Flight, Train, and Bus transit routes for all 101 treks.
 */

const TRANSIT_ENGINE = {
  origins: {
    delhi: { name: "Ex-Delhi (NCR)", code: "DEL", label: "Delhi" },
    jaipur: { name: "Ex-Jaipur (Rajasthan)", code: "JAI", label: "Jaipur" },
    hyderabad: { name: "Ex-Hyderabad (Telangana)", code: "HYD", label: "Hyderabad" }
  },

  getRoutes: function(trek, originKey = "delhi") {
    const region = trek.region;
    const subRegion = trek.subRegion;
    const trailhead = trek.trailhead;
    const hub = trek.nearestHub;
    const name = trek.name;

    // 1. BHUTAN KINGDOM
    if (region === "Bhutan") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Direct Himalayan Flight to Paro",
            desc: "Fly direct from Delhi (DEL) to Paro International (PBH) on Drukair (KB205) or Bhutan Airlines (B3773). Flight duration: 2 hrs 20 mins with sensational views of Everest, Kanchenjunga, and Jomolhari.",
            duration: "2h 20m flight",
            connection: "Private vehicle pickup from Paro Airport directly to hotel / trailhead at Drukgyel / Taktsang base (15-30 mins)."
          },
          train: {
            title: "Scenic Train via North Bengal Border",
            desc: "New Delhi to Hasimara Railway Station (HSA) via Brahmaputra Mail (15657) or Dibrugarh Rajdhani (20504) to New Alipurduar (NOQ) (24-26 hrs).",
            duration: "24-26 hrs train + 4.5 hrs road",
            connection: "Taxi from Hasimara to Jaigaon-Phuentsholing Border Gate (35 mins). After immigration clearance, 4.5 hrs scenic mountain drive to Paro/Thimphu."
          },
          bus: {
            title: "Overland Road Expedition via Siliguri",
            desc: "Fly to Bagdogra (IXB) or take train to NJP -> Taxi to Jaigaon Indo-Bhutan border gate (4 hrs, 150 km) -> Bhutan Royal Government Tourist transfer to Paro.",
            duration: "Approx 6 hrs from Siliguri border",
            connection: "All foreign and Indian tourists require a registered Bhutanese guide and sustainable development fee (SDF) clearance at the border."
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Connecting Flight via Delhi to Paro",
            desc: "Fly Jaipur (JAI) to Delhi (DEL) (50 mins, IndiGo/Air India) -> Connect to Drukair KB205 direct to Paro (PBH) (2h 20m). Total transit time approx 4.5 hrs.",
            duration: "4.5 hrs total air transit",
            connection: "Vehicle transfer from Paro airport directly to trailhead / Paro town."
          },
          train: {
            title: "Overland Rail via New Jalpaiguri / Hasimara",
            desc: "Jaipur Junction to New Jalpaiguri (NJP) via Bikaner-Guwahati Express (15633) -> Connecting local taxi to Hasimara & Phuentsholing border.",
            duration: "34 hrs train + 5 hrs road",
            connection: "Cross into Phuentsholing border post -> 145 km scenic drive to Paro."
          },
          bus: {
            title: "Jaipur to Delhi Shuttle + Bhutan Flight",
            desc: "Overnight Vande Bharat / AC sleeper bus Jaipur to Delhi (4 hrs) -> Direct Drukair morning flight from Delhi T3 to Paro.",
            duration: "Approx 7 hrs combined transit",
            connection: "Smoothest option from Rajasthan to avoid multi-day road transit."
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Fast Flight via Kolkata or Delhi to Paro",
            desc: "Fly Hyderabad (HYD) to Kolkata (CCU) (2 hrs) -> Direct Drukair / Bhutan Airlines flight from Kolkata to Paro (PBH) (1 hr 15 mins). Total air transit time: ~4.5 hrs.",
            duration: "4.5 hrs air transit",
            connection: "Direct airport transfer at Paro to your trailhead base camp."
          },
          train: {
            title: "Cross-Country Rail to Hasimara Border",
            desc: "Secunderabad to Howrah / Kolkata via Falaknuma Express (12704) -> Kamrup Express to Hasimara -> Taxi to Phuentsholing border.",
            duration: "38 hrs rail + 4.5 hrs road",
            connection: "Phuentsholing border immigration -> Mountain road to Paro."
          },
          bus: {
            title: "Fly to Kolkata + Direct Drukair",
            desc: "Direct flight to Netaji Subhash Chandra Bose Airport (CCU), then board daily morning flight to Paro.",
            duration: "Recommended for South India departures",
            connection: "Kolkata operates the most frequent daily flights into Bhutan."
          }
        };
      }
    }

    // 2. UTTARAKHAND (Panch Kedar, Garhwal & Kumaon Himalayas)
    if (trek.state === "Uttarakhand") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Delhi to Dehradun Jolly Grant Airport",
            desc: "IndiGo / Alliance Air direct flight from Delhi (DEL T2/T3) to Dehradun (DED Jolly Grant). Flight time: 50-55 mins.",
            duration: "55 mins flight + 1 hr cab to Rishikesh",
            connection: `From Jolly Grant Airport, taxi to Rishikesh (35 mins) or direct private Bolero/cab to trailhead at ${trailhead} (6-8 hrs).`
          },
          train: {
            title: "Vande Bharat / Jan Shatabdi to Haridwar / Dehradun",
            desc: "New Delhi to Haridwar / Dehradun on the fast Vande Bharat Express (22457, departs 07:00, arrives 11:30) or Nanda Devi AC Express (12205 overnight).",
            duration: "4h 15m train",
            connection: `Board early morning shared mountain taxi / GMOU bus from Haridwar/Rishikesh bus stand to ${trailhead}.`
          },
          bus: {
            title: "Overnight Volvo AC Sleeper from ISBT Kashmiri Gate",
            desc: "UTC / Private Volvo semi-sleeper from Delhi ISBT Kashmiri Gate to Rishikesh / Dehradun. Departs hourly from 21:00 to 23:30.",
            duration: "5.5-6 hrs bus (₹750)",
            connection: `Arrive Rishikesh Natraj Chowk at 05:00 AM -> Immediate shared Bolero departure along Badrinath/Kedarnath/Yamunotri highway to ${trailhead}.`
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Jaipur to Dehradun Direct / Connecting Flight",
            desc: "IndiGo direct flight from Jaipur (JAI) to Dehradun (DED Jolly Grant) (1 hr 15 mins).",
            duration: "1h 15m flight",
            connection: `Taxi from Jolly Grant Airport to Rishikesh (35 mins) -> Scenic drive along Alaknanda/Bhagirathi/Mandakini river to ${trailhead}.`
          },
          train: {
            title: "Direct Ajmer-Haridwar Express",
            desc: "Board Ajmer-Haridwar Express (19609, departs Jaipur 21:05, arrives Haridwar 07:35 AM) or Yoga Express (19031).",
            duration: "10.5 hrs overnight train",
            connection: `Walk out of Haridwar station to adjacent taxi stand -> Direct shared jeep / bus departure to ${trailhead}.`
          },
          bus: {
            title: "Overnight AC Sleeper Jaipur to Haridwar / Rishikesh",
            desc: "RSRTC / Private multi-axle Volvo bus from Sindhi Camp / 200 Ft Bypass Jaipur directly to Rishikesh (via Roorkee).",
            duration: "9-10 hrs overnight bus",
            connection: `Reach Rishikesh early morning -> Onward mountain road transfer to ${trailhead}.`
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Direct Hyderabad to Dehradun Flight",
            desc: "IndiGo direct flight from Hyderabad (HYD) to Dehradun (DED Jolly Grant) (2 hrs 25 mins, 6E 6115).",
            duration: "2h 25m direct flight",
            connection: `Airport cab to Rishikesh (35 mins) -> Overnight rest -> Early morning mountain taxi to ${trailhead}.`
          },
          train: {
            title: "Superfast Telangana Express to Delhi + Onward Train",
            desc: "Secunderabad to New Delhi on Telangana Express (12723, 22 hrs) -> Transfer to Dehradun Vande Bharat or Jan Shatabdi (4 hrs).",
            duration: "26 hrs total rail transit",
            connection: `Arrival at Haridwar -> Mountain taxi to ${trailhead}.`
          },
          bus: {
            title: "Fly to Dehradun (Recommended)",
            desc: "Due to 1,650 km distance, booking a direct flight from HYD to DED Jolly Grant is the safest and fastest route for South Indian trekkers.",
            duration: "Approx 3.5 hrs door-to-Rishikesh",
            connection: `Shared jeep or private taxi transfer up the valley to ${trailhead}.`
          }
        };
      }
    }

    // 3. MAHARASHTRA SAHYADRIS (Harihar, Kalsubai, Harishchandragad, Tamhini, etc.)
    if (region === "Maharashtra (Sahyadris)") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Delhi to Mumbai (BOM) or Pune (PNQ)",
            desc: "Dozens of daily flights from Delhi (DEL) to Mumbai (BOM) or Pune (PNQ) (2 hrs 10 mins).",
            duration: "2h 10m flight",
            connection: `From Mumbai: Central Railway local train to Kasara / Karjat / Kalyan -> ST bus or local auto/jeep to ${trailhead}. From Pune: Cab/bus via Paud/Ghat road.`
          },
          train: {
            title: "August Kranti Rajdhani / Golden Temple Mail to Kalyan",
            desc: "New Delhi to Kalyan Junction (KYN) on August Kranti Rajdhani (12954, 15 hrs) or Mangala Lakshadweep Express.",
            duration: "15-16 hrs fast train",
            connection: `From Kalyan station, take Kasara or Karjat local suburban train (45-60 mins) -> Jeep/ST bus directly to base village of ${name}.`
          },
          bus: {
            title: "Fly to Mumbai/Pune + MSRTC ST Bus",
            desc: "Best approach from Delhi is taking flight to Mumbai T2 -> Local suburban train from Ghatkopar/Thane to Kasara/Kalyan -> ST bus to ${trailhead}.",
            duration: "Approx 4.5 hrs total transit",
            connection: `Local private jeeps operate round-the-clock from Kasara and Karjat stations to Sahyadri trekking bases.`
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Direct Flight Jaipur to Mumbai / Pune",
            desc: "Daily direct flights from Jaipur (JAI) to Mumbai (BOM) (1h 45m) or Pune (PNQ) (1h 50m).",
            duration: "1h 45m flight",
            connection: `Take local train to Kalyan / Kasara / Karjat -> Shared jeep to ${trailhead}.`
          },
          train: {
            title: "Direct Jaipur to Kalyan / Pune Superfast",
            desc: "Jaipur Junction to Kalyan / Pune on Jaipur-Pune Superfast Express (12940, 16.5 hrs) or Marusagar Express.",
            duration: "16-17 hrs train",
            connection: `De-board at Kalyan Junction -> Local train to Kasara/Igatpuri or Karjat -> Taxi to ${trailhead}.`
          },
          bus: {
            title: "Overnight Sleeper Bus to Mumbai/Pune",
            desc: "Private multi-axle AC sleeper buses run daily from Jaipur to Mumbai/Pune via Ahmedabad/Surat.",
            duration: "19-21 hrs bus",
            connection: `De-board at Thane or Vashi -> Local transport to ${trailhead}.`
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Direct Hyderabad to Pune (PNQ) / Mumbai (BOM)",
            desc: "Fly direct from Hyderabad (HYD) to Pune (PNQ) (1 hr 10 mins) or Mumbai (BOM) (1 hr 20 mins). Multiple daily departures on IndiGo/Air India.",
            duration: "1h 15m flight",
            connection: `Pune airport is closest for Harishchandragad, Tamhini, Aadrai, and Kalsubai. Hire cab or take ST bus to ${trailhead}.`
          },
          train: {
            title: "Secunderabad to Pune Vande Bharat / Shatabdi",
            desc: "Secunderabad to Pune on the fast Shatabdi Express (12026, 8.5 hrs) or Hussainsagar Express (12702 overnight, 11 hrs).",
            duration: "8.5 hrs train",
            connection: `From Pune station, board MSRTC bus to Junnar / Alephata / Malshej or local train to Lonavala -> Cab to ${trailhead}.`
          },
          bus: {
            title: "Direct Overnight AC Sleeper Hyderabad to Pune",
            desc: "Frequent daily overnight multi-axle sleeper buses from Gachibowli / Ameerpet Hyderabad to Swargate / Wakad Pune (Orange, VRL, KSRTC).",
            duration: "8.5-9 hrs overnight bus (₹900 - ₹1,400)",
            connection: `Arrive Pune at 06:00 AM -> Immediate bus or rented self-drive car up to ${trailhead}.`
          }
        };
      }
    }

    // 4. SOUTH INDIA (Karnataka, Kerala, Tamil Nadu)
    if (region === "South India") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Delhi to Bangalore (BLR) / Mangalore (IXE) / Kochi (COK)",
            desc: "Fly direct to Bangalore (BLR, 2h 45m) for Kudremukh, Kumara Parvatha, Tadiandamol; or to Mangalore (IXE) for Western Ghats; or to Kochi (COK) for Munnar.",
            duration: "2h 45m flight",
            connection: `From Bangalore/Mangalore, board overnight KSRTC Airavat Club Class bus to Chikmagalur / Madikeri / Kukke Subramanya -> Jeep to ${trailhead}.`
          },
          train: {
            title: "Karnataka Express / Rajdhani to Bangalore",
            desc: "New Delhi to KSR Bengaluru on Bangalore Rajdhani (22692, 33 hrs) or Karnataka Express (12628).",
            duration: "33-35 hrs train",
            connection: `Onward KSRTC bus from Majestic (Kempegowda) bus stand to trailhead.`
          },
          bus: {
            title: "Fly to Bangalore + KSRTC Overnight Sleeper",
            desc: "Take flight to BLR -> Airport Flybus to Mysore/Satellite bus stand -> KSRTC non-stop bus to Western Ghats base.",
            duration: "Approx 8 hrs combined transit",
            connection: `Jeep transfer to ${trailhead}.`
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Direct Flight Jaipur to Bangalore (BLR)",
            desc: "Fly direct from Jaipur (JAI) to Bangalore (BLR) (2 hrs 25 mins, IndiGo).",
            duration: "2h 25m flight",
            connection: `Overnight sleeper bus from Bangalore to Chikmagalur / Coorg / Kukke Subramanya -> Local transfer to ${trailhead}.`
          },
          train: {
            title: "Jaipur-Mysore Express (12976)",
            desc: "Direct weekly long-distance express from Jaipur to Bangalore City and Mysore.",
            duration: "40 hrs train",
            connection: `Bus transfer from Bangalore to base camp.`
          },
          bus: {
            title: "Flight to BLR + Local Bus",
            desc: "Fastest route: Morning flight from Jaipur to Bangalore, evening luxury bus to Coorg/Chikmagalur.",
            duration: "Recommended transit",
            connection: `Arrive base early morning ready for the trek.`
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Short Flight Hyderabad to Bangalore / Mangalore / Coimbatore",
            desc: "Fly direct from Hyderabad (HYD) to Bangalore (BLR, 1 hr) or Mangalore (IXE, 1h 20m) or Coimbatore (CJB, 1h 25m for Ooty).",
            duration: "1 hr flight",
            connection: `From airport, direct highway cab or state bus to ${trailhead}.`
          },
          train: {
            title: "Kacheguda to Bangalore Vande Bharat / Express",
            desc: "Kacheguda to Yesvantpur on Vande Bharat Express (20703, 8 hrs 15 mins) or Kacheguda-Mysore Express (12785 overnight).",
            duration: "8h 15m train",
            connection: `From Bangalore, connecting KSRTC Airavat bus to ${hub} -> Jeep to ${trailhead}.`
          },
          bus: {
            title: "Direct Overnight Sleeper Bus to Bangalore / Western Ghats",
            desc: "Direct multi-axle AC sleeper buses from Hyderabad (Gachibowli/Miyapur) to Bangalore (8 hrs) or direct services to Mangalore/Chikmagalur (12-14 hrs).",
            duration: "8-12 hrs bus",
            connection: `Overnight sleep on bus, wake up at the foot of Western Ghats -> Jeep to ${trailhead}.`
          }
        };
      }
    }

    // 5. NORTHEAST INDIA (Meghalaya, Nagaland, Arunachal, Sikkim)
    if (region === "Northeast India") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Delhi to Guwahati (GAU) / Bagdogra (IXB) / Dimapur (DMU)",
            desc: "Direct flights from Delhi (DEL) to Guwahati (GAU, 2h 15m) for Meghalaya/Arunachal; Bagdogra (IXB, 2h) for Sikkim/Sandakphu; Dimapur (DMU) for Nagaland/Dzukou.",
            duration: "2h 15m direct flight",
            connection: `From Guwahati airport, shared tourist taxi (Swift Dzire/Innova) to Shillong (3 hrs, ₹500/seat) -> Local taxi to Cherrapunji / ${trailhead}.`
          },
          train: {
            title: "Guwahati Rajdhani Express (20504/20506)",
            desc: "New Delhi to Guwahati Railway Station on the high-speed Rajdhani Express via Patna/NJP.",
            duration: "27 hrs train",
            connection: `From Guwahati railway station (Paltan Bazaar), shared Sumo / Wizzride cab to Shillong or Kaziranga -> Trailhead.`
          },
          bus: {
            title: "Fly to Guwahati + Shared Cruiser / Wizzride Cab",
            desc: "Guwahati Airport has dedicated counter for shared pre-paid cabs to Police Bazaar Shillong -> Private Maruti 800/Alto to ${trailhead}.",
            duration: "Approx 5 hrs total from landing",
            connection: `Roads in Meghalaya are smooth national highways.`
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Connecting Flight Jaipur to Guwahati / Bagdogra",
            desc: "Fly Jaipur (JAI) to Guwahati (GAU) connecting via Delhi or Kolkata (3.5 - 4.5 hrs total flight time).",
            duration: "4 hrs air transit",
            connection: `Shared taxi from Guwahati to Shillong / Nagaland base -> Local transfer to ${trailhead}.`
          },
          train: {
            title: "Bikaner-Guwahati Express (15633)",
            desc: "Direct train passing through Jaipur Junction to Guwahati Railway Station.",
            duration: "38 hrs train journey",
            connection: `Arrival at Guwahati -> Shared Sumo to trailhead.`
          },
          bus: {
            title: "Flight via Delhi/Kolkata + Road Transfer",
            desc: "Long distance (>2,100 km). Highly recommend booking morning flight to GAU -> Afternoon scenic drive to Shillong.",
            duration: "Approx 7 hrs door-to-Shillong",
            connection: `Taxi from Shillong to ${trailhead}.`
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Direct Flight Hyderabad to Guwahati (GAU) / Bagdogra (IXB)",
            desc: "IndiGo direct flight from Hyderabad (HYD) to Guwahati (GAU) (2 hrs 40 mins) or direct to Bagdogra (IXB) (2 hrs 15 mins).",
            duration: "2h 40m direct flight",
            connection: `From Guwahati: Shared luxury cab to Shillong (3 hrs) -> Local cab to ${trailhead}. For Sikkim: Bagdogra to Gangtok (4 hrs).`
          },
          train: {
            title: "Secunderabad to Guwahati Special Express",
            desc: "Secunderabad to Guwahati via East Coast Railway (SC-GHY Express, 42 hrs).",
            duration: "42 hrs train",
            connection: `De-board at Guwahati -> Road transfer to base camp.`
          },
          bus: {
            title: "Direct Flight + Scenic Hill Cab",
            desc: "Direct morning flight from HYD to GAU -> Scenic drive across Brahmaputra river and Umiam Lake to Meghalaya base.",
            duration: "Approx 6 hrs total transit",
            connection: `Fastest and most comfortable connection from South India.`
          }
        };
      }
    }

    // 6. NEPAL CLASSICS (EBC, ABC, Mardi, Dolpo)
    if (region === "Nepal Classics") {
      if (originKey === "delhi") {
        return {
          flight: {
            title: "Delhi to Kathmandu Direct International Flight",
            desc: "Daily direct international flights from Delhi (DEL) to Kathmandu Tribhuvan (KTM) on Nepal Airlines, IndiGo, or Air India. Flight duration: 1 hr 40 mins.",
            duration: "1h 40m international flight",
            connection: "From Kathmandu: For EBC take mountain flight to Lukla (35 mins); for ABC/Mardi take tourist bus or 25-min flight to Pokhara."
          },
          train: {
            title: "Delhi to Gorakhpur Rail + Overland Sonauli Border",
            desc: "New Delhi to Gorakhpur Junction (GKP) via Vande Bharat / Vaishali Express (11 hrs) -> Bus to Sonauli border (2.5 hrs) -> Nepalese bus to Pokhara or Kathmandu.",
            duration: "14 hrs train + 8 hrs overland",
            connection: "Indian citizens only require original Aadhaar or Voter ID for border crossing and trekking permits."
          },
          bus: {
            title: "DTC Delhi to Kathmandu Direct Volvo Bus",
            desc: "Direct international AC Volvo bus operated by DTC / Nepal Yatayat from Ambedkar Stadium Terminal Delhi to Swayambhu Kathmandu.",
            duration: "28-30 hrs road journey (₹2,800)",
            connection: "Crosses via Sonauli/Bhairahawa border with customs check."
          }
        };
      } else if (originKey === "jaipur") {
        return {
          flight: {
            title: "Jaipur to Kathmandu via Delhi",
            desc: "Fly Jaipur (JAI) to Delhi (DEL) (50 mins) -> Connect to direct flight DEL to Kathmandu (KTM) (1h 40m). Total transit time: approx 3.5 hrs.",
            duration: "3.5 hrs air transit",
            connection: "Domestic flight to Lukla (EBC) or tourist coach to Pokhara (ABC)."
          },
          train: {
            title: "Train via Gorakhpur to Sonauli Border",
            desc: "Jaipur to Gorakhpur via Gorakhpur Express (15098) -> Sonauli border crossing into Nepal.",
            duration: "18 hrs train + 8 hrs road",
            connection: "Overland bus to Pokhara / Kathmandu."
          },
          bus: {
            title: "Jaipur to Delhi Volvo + Direct Kathmandu Flight",
            desc: "Expressway cab/bus to Delhi T3 -> Direct international flight to Kathmandu.",
            duration: "Approx 6 hrs total transit",
            connection: "Most popular route for Rajasthan trekkers."
          }
        };
      } else { // hyderabad
        return {
          flight: {
            title: "Hyderabad to Kathmandu connecting via Delhi / Mumbai",
            desc: "Fly Hyderabad (HYD) to Kathmandu (KTM) connecting via Delhi or Mumbai (Air India / IndiGo). Total travel time: ~4.5 - 5 hrs.",
            duration: "4.5 hrs flight transit",
            connection: "Arrival at Kathmandu Tribhuvan -> Transfer to Thamel hotel -> Onward domestic connection to trailhead."
          },
          train: {
            title: "Secunderabad to Gorakhpur + Sonauli Border",
            desc: "Secunderabad to Gorakhpur via Raptisagar Express (12512, 32 hrs) -> Border crossing into Nepal.",
            duration: "32 hrs train + border bus",
            connection: "Connecting bus to Pokhara/Kathmandu."
          },
          bus: {
            title: "Connecting Flights via Delhi (Recommended)",
            desc: "Best and fastest approach from Telangana: morning flight from HYD, arrive Kathmandu by afternoon ready to collect TIMS/ACAP permits.",
            duration: "Approx 5 hrs total transit",
            connection: "Taxi to domestic terminal for Lukla/Pokhara flights."
          }
        };
      }
    }

    // 7. DEFAULT / FALLBACK (Himalayas / Spiti / Rajasthan)
    return {
      flight: {
        title: `Flight to ${hub}`,
        desc: `Book flight from ${this.origins[originKey].name} to nearest airport at ${hub}.`,
        duration: "1 - 3 hrs flight",
        connection: `Taxi or shared transport from airport to trailhead at ${trailhead}.`
      },
      train: {
        title: `Train to nearest railhead at ${hub}`,
        desc: `Express train connectivity from ${this.origins[originKey].label} to ${hub}.`,
        duration: "Varies by train route",
        connection: `Local bus or private jeep from station to ${trailhead}.`
      },
      bus: {
        title: `Interstate Road / Volvo Transit`,
        desc: `State transport or private sleeper bus from ${this.origins[originKey].label} toward ${hub}.`,
        duration: "Overnight road transit",
        connection: `Connecting mountain jeep up to ${trailhead}.`
      }
    };
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { TRANSIT_ENGINE };
}
