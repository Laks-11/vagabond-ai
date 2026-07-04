// AI Travel Planner Procedural Itinerary Generator

// Predefined Destination Coordinates
export const DESTINATION_COORDS = {
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  rome: [41.9028, 12.4964],
  bali: [-8.4095, 115.1889],
  newyork: [40.7128, -74.0060],
  london: [51.5074, -0.1278],
  sydney: [-33.8688, 151.2093],
  cairo: [30.0444, 31.2357]
};

// Travel Itinerary Presets & Content Library
const PRESETS = {
  tokyo: {
    backpacker: [
      { time: '09:00 AM', title: 'Senso-ji Temple', desc: 'Visit Tokyo\'s oldest and most iconic Buddhist temple in Asakusa. Walk along Nakamise Street to browse budget-friendly traditional snacks.', cost: 0, offset: [0.015, -0.015] },
      { time: '12:30 PM', title: 'Tsukiji Outer Market', desc: 'Savor street food lunch. Taste fresh tamagoyaki (sweet egg omelet) and cheap tuna bowls at outer food stalls.', cost: 12, offset: [-0.01, 0.01] },
      { time: '03:00 PM', title: 'Ueno Park & Museums', desc: 'Stroll around the massive park, admire the Shinobazu Pond lotus leaves, and visit the Tokyo National Museum (inexpensive entry).', cost: 5, offset: [0.02, -0.005] },
      { time: '07:00 PM', title: 'Omoide Yokocho (Memory Lane)', desc: 'Explore this narrow alleyway near Shinjuku station. Enjoy budget chicken yakitori skewers inside a rustic, vintage stall.', cost: 15, offset: [0.01, -0.025] }
    ],
    moderate: [
      { time: '09:30 AM', title: 'Meiji Jingu Shrine & Harajuku', desc: 'Walk under the massive torii gate into the quiet forest shrine. Afterward, explore the vibrant shops along Takeshita Street.', cost: 0, offset: [-0.005, -0.02] },
      { time: '01:00 PM', title: 'Shibuya Crossing & Lunch', desc: 'Cross the world\'s busiest pedestrian intersection. Have a premium tonkatsu or conveyor-belt sushi lunch nearby.', cost: 25, offset: [-0.015, -0.022] },
      { time: '04:00 PM', title: 'Shibuya Sky Observatory', desc: 'Ascend to the open-air sky deck on top of Shibuya Scramble Square for breathtaking 360-degree views of Tokyo.', cost: 20, offset: [-0.014, -0.021] },
      { time: '07:30 PM', title: 'Roppongi Izakaya Dinner', desc: 'Experience a traditional Japanese pub dinner with sashimi, karaage, and local drinks in a lively atmosphere.', cost: 45, offset: [-0.02, -0.01] }
    ],
    luxury: [
      { time: '10:00 AM', title: 'Private Tea Ceremony in Hamarikyu Gardens', desc: 'Enjoy matcha tea and traditional sweets in a historic tea house sitting on a tidal pond, accompanied by a private guide.', cost: 120, offset: [-0.018, 0.008] },
      { time: '01:00 PM', title: 'Ginza Fine Dining & High-end Shopping', desc: 'Enjoy a multi-course Michelin-starred sushi lunch, followed by exclusive boutique browsing along Chuo-dori.', cost: 250, offset: [-0.008, 0.015] },
      { time: '04:30 PM', title: 'teamLab Planets Digital Art Museum', desc: 'Explore the immersive multi-sensory digital installation barefoot. Features sensory water rooms and infinity crystal displays.', cost: 40, offset: [-0.03, 0.025] },
      { time: '08:00 PM', title: 'Omakase Sushi Dinner in Roppongi', desc: 'Savor an intimate 20-course chef\'s choice dinner prepared by a master sushi artisan using seasonal ingredients.', cost: 350, offset: [-0.02, -0.01] }
    ]
  },
  paris: {
    backpacker: [
      { time: '09:00 AM', title: 'Montmartre & Sacré-Cœur', desc: 'Climb the steps to the white basilica for free panoramic views of the city. Stroll through Place du Tertre to see street painters.', cost: 0, offset: [0.03, -0.01] },
      { time: '12:30 PM', title: 'Rue Mouffetard Street Lunch', desc: 'Grab a freshly baked, warm crêpe or baguette sandwich from one of Paris\' oldest food markets.', cost: 8, offset: [-0.02, 0.005] },
      { time: '02:30 PM', title: 'Louvre Palace Courtyard & Tuileries Gardens', desc: 'Admire the famous Glass Pyramid from the courtyard. Sit in the iconic green metal chairs by the fountain.', cost: 0, offset: [0.001, -0.015] },
      { time: '07:00 PM', title: 'Sunset Picnic at Seine Banks', desc: 'Assemble wine, baguettes, and French cheese from a local supermarket. Relax on the banks of Pont des Arts.', cost: 12, offset: [-0.005, -0.01] }
    ],
    moderate: [
      { time: '09:30 AM', title: 'Sainte-Chapelle & Notre-Dame', desc: 'Behold the jaw-dropping 13th-century stained glass windows. Stroll outside the majestic Notre-Dame Cathedral.', cost: 15, offset: [-0.008, 0.002] },
      { time: '12:30 PM', title: 'Latin Quarter Bistro Lunch', desc: 'Indulge in classic onion soup, duck confit, and crème brûlée at a cozy traditional French bistro.', cost: 35, offset: [-0.012, 0.006] },
      { time: '03:00 PM', title: 'Louvre Museum Guided Tour', desc: 'Skip the long lines with a timed-entry ticket to see the Mona Lisa, Winged Victory of Samothrace, and Venus de Milo.', cost: 22, offset: [0.001, -0.015] },
      { time: '08:00 PM', title: 'Eiffel Tower Night Cruise', desc: 'Board a glass canopy boat on the Seine. Watch the Eiffel Tower sparkle while listening to history narrations.', cost: 25, offset: [-0.006, -0.045] }
    ],
    luxury: [
      { time: '09:00 AM', title: 'Private VIP Eiffel Tower Access', desc: 'Enjoy elevator tickets to the very summit of the Eiffel Tower with a dedicated private guide explaining architecture.', cost: 160, offset: [-0.006, -0.045] },
      { time: '12:30 PM', title: 'Michelin Lunch at Jules Verne', desc: 'Indulge in five-star gastronomic dining suspended directly on the second platform of the Eiffel Tower.', cost: 300, offset: [-0.006, -0.045] },
      { time: '03:30 PM', title: 'Champs-Élysées Private Shopping Concierge', desc: 'Venture into luxury boutiques along Avenue Montaigne with a dedicated fashion shopper and private salon access.', cost: 200, offset: [0.008, -0.038] },
      { time: '08:00 PM', title: 'Gastronomic Dinner Cruise', desc: 'A 5-course gourmet tasting dinner with fine wine pairings aboard a private luxury yacht floating down the Seine River.', cost: 450, offset: [-0.002, -0.02] }
    ]
  }
};

// Generic list of activities by interest (used to enrich generated trips or fallback)
const INTEREST_ACTIVITIES = {
  culture: [
    { title: 'Historical Museum Exhibition', desc: 'Browse the national gallery to observe local heritage relics and curated historical collections.', costMultiplier: 1.0 },
    { title: 'Cathedral / Heritage Site Walk', desc: 'Examine historic masonry and architectural grandeur of the city\'s iconic spiritual landmark.', costMultiplier: 0.2 },
    { title: 'Local Artisan Workshop', desc: 'Participate in or watch traditional crafts, pottery, or weaving demonstrations.', costMultiplier: 1.5 }
  ],
  food: [
    { title: 'Street Food Market Crawl', desc: 'Sample authentic regional delicacies and sweet pastries at an active farmer\'s market.', costMultiplier: 0.6 },
    { title: 'Traditional Gastronomy Class', desc: 'Learn local cooking techniques, spices, and prep under an expert chef instruction.', costMultiplier: 2.5 },
    { title: 'Cozy Neighborhood Cafe Tasting', desc: 'Sit down for specialty coffees, house brews, and artisanal pastries.', costMultiplier: 0.5 }
  ],
  adventure: [
    { title: 'Mountain / Ridge Wilderness Hike', desc: 'Ascend challenging terrains to secure breathtaking views of the surrounding countryside.', costMultiplier: 0.1 },
    { title: 'Ziplining & Tree Canopy Trails', desc: 'Soar through forest canopies on high-speed cable courses and suspended rope bridges.', costMultiplier: 2.2 },
    { title: 'Quad Biking Backroads Exploration', desc: 'Rent an all-terrain vehicle to navigate off-road dirt tracks and rustic rural terrain.', costMultiplier: 3.5 }
  ],
  nature: [
    { title: 'Botanical Gardens Stroll', desc: 'Wander through glass greenhouses, local flora beds, and tranquil water lily ponds.', costMultiplier: 0.3 },
    { title: 'Scenic Lake Boat Cruise', desc: 'Glide across mirror-like waters surrounded by rolling hills and lush green trees.', costMultiplier: 1.2 },
    { title: 'Waterfall Forest Expedition', desc: 'Hike through woodlands to swim in a cool, deep basin beneath a rushing waterfall.', costMultiplier: 0.4 }
  ],
  shopping: [
    { title: 'Artisanal Flea Market Browsing', desc: 'Comb through rows of vintage trinkets, hand-made souvenirs, and local posters.', costMultiplier: 0.2 },
    { title: 'Modern Galleria Fashion Tour', desc: 'Browse flagship stores and local designers in a spectacular architectural shopping arcade.', costMultiplier: 1.5 },
    { title: 'Traditional Craft Bazaar', desc: 'Barter for textiles, jewelry, spices, and unique carvings directly from local vendors.', costMultiplier: 0.8 }
  ],
  relaxation: [
    { title: 'Mineral Hot Springs / Spa Bathing', desc: 'Soak in warming geothermal pools or hot tubs to relieve travel soreness and tension.', costMultiplier: 2.0 },
    { title: 'Quiet Seaside / Beach Sunset Lounge', desc: 'Relax on a rented sunbed under palm trees, listening to the gentle ocean waves.', costMultiplier: 0.5 },
    { title: 'Scenic Viewpoint Picnic', desc: 'Spread a blanket at a quiet grassy hill overlook, sipping teas and fresh juices.', costMultiplier: 0.4 }
  ]
};

// Steps shown in the AI log simulation
const AI_THOUGHT_STEPS = [
  'Initializing Vagabond-1.2 Generative Trip Engine...',
  'Connecting to global geographical databases...',
  'Analyzing travel dates and seasonal calendars...',
  'Querying average hotel rates and transport indices...',
  'Searching high-rated points of interest matching tags...',
  'Optimizing transit pathways for geographic efficiency...',
  'Synthesizing day-by-day itinerary segments...',
  'Drafting customized packing suggestions...',
  'Finalizing travel details and compiling workspace...'
];

export const ai = {
  /**
   * Simulates the AI generating process by printing step logs sequentially
   * @param {Function} onLog Callback triggered when a new thought log is printed
   * @param {Function} onComplete Callback triggered when the simulated generation completes
   */
  simulateGeneration(onLog, onComplete) {
    let index = 0;
    const interval = setInterval(() => {
      if (index < AI_THOUGHT_STEPS.length) {
        onLog(AI_THOUGHT_STEPS[index]);
        index++;
      } else {
        clearInterval(interval);
        onComplete();
      }
    }, 450); // Speed up slightly to keep it responsive (around 4 seconds total)
  },

  /**
   * Generates a fully customized itinerary based on criteria
   * @param {string} destination Destination name
   * @param {string} startDate Travel start date
   * @param {string} endDate Travel end date
   * @param {string} budgetTier 'backpacker' | 'moderate' | 'luxury'
   * @param {Array<string>} interests List of interest tags selected
   * @returns {Object} Full trip object
   */
  generateItinerary(destination, startDate, endDate, budgetTier, interests) {
    const tripId = `trip_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    // Normalize destination name for keying
    const destNorm = destination.toLowerCase().replace(/[^a-z]/g, '');
    
    // Determine Base Coordinates
    let baseCoords = DESTINATION_COORDS[destNorm];
    if (!baseCoords) {
      // Fallback pseudo-random coordinate based on destination name hash
      let hash = 0;
      for (let i = 0; i < destNorm.length; i++) {
        hash = destNorm.charCodeAt(i) + ((hash << 5) - hash);
      }
      const lat = (hash % 60) + 10; // Between 10 and 70 deg North
      const lng = ((hash * 3) % 180) - 90; // Between -90 and 90 deg
      baseCoords = [lat, lng];
    }

    // Determine Budget Multipliers & Daily totals
    let budgetMultiplier = 1;
    let dailyBudget = 80;
    if (budgetTier === 'backpacker') {
      budgetMultiplier = 0.5;
      dailyBudget = 50;
    } else if (budgetTier === 'moderate') {
      budgetMultiplier = 1.5;
      dailyBudget = 180;
    } else if (budgetTier === 'luxury') {
      budgetMultiplier = 6.0;
      dailyBudget = 600;
    }

    // Parse Dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    
    const budgetTotal = dailyBudget * daysDiff;

    // Generate daily itineraries
    const days = [];
    const hasPreset = PRESETS[destNorm] && PRESETS[destNorm][budgetTier];

    for (let dayNum = 1; dayNum <= daysDiff; dayNum++) {
      const dayActivities = [];
      let dayTheme = '';

      if (hasPreset && PRESETS[destNorm][budgetTier][dayNum - 1]) {
        // Use exact preset content if available
        const presetItems = PRESETS[destNorm][budgetTier];
        // Cycle through preset items if trip length is longer than preset lists
        const itemIdx = (dayNum - 1) % presetItems.length;
        const baseAct = presetItems[itemIdx];
        
        // Let's create 3 activities for this day based on the preset
        dayTheme = `Explore ${destination} Highlights`;
        
        // Activity 1: Morning
        dayActivities.push({
          id: `act_${tripId}_d${dayNum}_1`,
          time: '09:30 AM',
          title: baseAct.title,
          desc: baseAct.desc,
          cost: Math.round(baseAct.cost),
          coords: [baseCoords[0] + baseAct.offset[0], baseCoords[1] + baseAct.offset[1]]
        });

        // Activity 2: Afternoon (use a different preset index or interest-based fallback)
        const nextIdx = (itemIdx + 1) % presetItems.length;
        const secAct = presetItems[nextIdx];
        dayActivities.push({
          id: `act_${tripId}_d${dayNum}_2`,
          time: '02:00 PM',
          title: secAct.title,
          desc: secAct.desc,
          cost: Math.round(secAct.cost),
          coords: [baseCoords[0] + secAct.offset[0], baseCoords[1] + secAct.offset[1]]
        });

        // Activity 3: Evening
        const thirdIdx = (itemIdx + 2) % presetItems.length;
        const thdAct = presetItems[thirdIdx];
        dayActivities.push({
          id: `act_${tripId}_d${dayNum}_3`,
          time: '07:30 PM',
          title: thdAct.title,
          desc: thdAct.desc,
          cost: Math.round(thdAct.cost),
          coords: [baseCoords[0] + thdAct.offset[0], baseCoords[1] + thdAct.offset[1]]
        });
      } else {
        // Procedurally generate day content based on interests
        const selectedInterest = interests[ (dayNum - 1) % interests.length ] || 'culture';
        dayTheme = `${selectedInterest.charAt(0).toUpperCase() + selectedInterest.slice(1)} & Sightseeing`;
        
        const possibleActs = INTEREST_ACTIVITIES[selectedInterest] || INTEREST_ACTIVITIES.culture;
        
        // Make 3 distinct activities
        const times = ['10:00 AM', '02:30 PM', '07:00 PM'];
        for (let i = 0; i < 3; i++) {
          const actTemplate = possibleActs[i % possibleActs.length];
          const rawCost = (i === 2 ? 30 : 15) * actTemplate.costMultiplier * budgetMultiplier;
          
          // Slight coordinates variations to draw a visible track path
          const latOffset = (Math.sin(dayNum * 2 + i) * 0.015);
          const lngOffset = (Math.cos(dayNum * 2 + i) * 0.015);

          dayActivities.push({
            id: `act_${tripId}_d${dayNum}_${i+1}`,
            time: times[i],
            title: `${actTemplate.title} in ${destination}`,
            desc: `${actTemplate.desc} Recommended specifically matching your preference for ${selectedInterest} and ${budgetTier} budget.`,
            cost: Math.round(rawCost),
            coords: [baseCoords[0] + latOffset, baseCoords[1] + lngOffset]
          });
        }
      }

      days.push({
        dayNumber: dayNum,
        theme: dayTheme,
        activities: dayActivities
      });
    }

    // Generate Default Packing List based on interests
    const checklist = {
      clothing: [
        { id: `pack_${tripId}_c1`, name: 'Casual shirts / tops', checked: false },
        { id: `pack_${tripId}_c2`, name: 'Comfortable jeans / trousers', checked: false },
        { id: `pack_${tripId}_c3`, name: 'Undergarments & socks', checked: false },
        { id: `pack_${tripId}_c4`, name: 'Walking shoes', checked: false }
      ],
      electronics: [
        { id: `pack_${tripId}_e1`, name: 'Smartphone and charger', checked: false },
        { id: `pack_${tripId}_e2`, name: 'Power bank', checked: false },
        { id: `pack_${tripId}_e3`, name: 'Universal travel plug adapter', checked: false }
      ],
      toiletries: [
        { id: `pack_${tripId}_t1`, name: 'Toothbrush & toothpaste', checked: false },
        { id: `pack_${tripId}_t2`, name: 'Deodorant / Fragrance', checked: false },
        { id: `pack_${tripId}_t3`, name: 'Travel-size shampoo & shower gel', checked: false }
      ],
      documents: [
        { id: `pack_d1`, name: 'Passport / ID card', checked: false },
        { id: `pack_d2`, name: 'Flight boarding passes / Tickets', checked: false },
        { id: `pack_d3`, name: 'Credit card and local currency cash', checked: false }
      ]
    };

    // Add customized packing items based on selected interests
    interests.forEach(interest => {
      if (interest === 'adventure') {
        checklist.clothing.push({ id: `pack_${tripId}_adv1`, name: 'Sturdy hiking boots', checked: false });
        checklist.clothing.push({ id: `pack_${tripId}_adv2`, name: 'Quick-dry activewear', checked: false });
        checklist.electronics.push({ id: `pack_${tripId}_adv3`, name: 'Action camera (GoPro)', checked: false });
      } else if (interest === 'nature') {
        checklist.clothing.push({ id: `pack_${tripId}_nat1`, name: 'Rain jacket / Windbreaker', checked: false });
        checklist.toiletries.push({ id: `pack_${tripId}_nat2`, name: 'Insect repellent spray', checked: false });
        checklist.toiletries.push({ id: `pack_${tripId}_nat3`, name: 'SPF 50+ Sunscreen', checked: false });
      } else if (interest === 'relaxation') {
        checklist.clothing.push({ id: `pack_${tripId}_rel1`, name: 'Swimwear / Swim trunks', checked: false });
        checklist.clothing.push({ id: `pack_${tripId}_rel2`, name: 'Comfortable sandals / flip flops', checked: false });
        checklist.toiletries.push({ id: `pack_${tripId}_rel3`, name: 'Hydrating face mist', checked: false });
      } else if (interest === 'food') {
        checklist.toiletries.push({ id: `pack_${tripId}_food1`, name: 'Antacids / Indigestion pills', checked: false });
      }
    });

    // Populate some initial default expenses (e.g. Flight booking, Hotel booking deposit)
    const initialExpenses = [];
    const hotelCost = Math.round(dailyBudget * 0.45 * daysDiff);
    const flightCost = Math.round(dailyBudget * 0.9);

    initialExpenses.push({
      id: `exp_${tripId}_init1`,
      title: 'Flight Ticket Booking',
      amount: flightCost,
      category: 'transport',
      date: new Date().toISOString().split('T')[0]
    });
    initialExpenses.push({
      id: `exp_${tripId}_init2`,
      title: 'Hotel Accommodations Reservation',
      amount: hotelCost,
      category: 'stay',
      date: new Date().toISOString().split('T')[0]
    });

    // Calculate sum of initial expenses
    const initialSpentSum = flightCost + hotelCost;

    return {
      id: tripId,
      destination,
      startDate,
      endDate,
      budgetTier,
      budgetTotal,
      interests,
      days,
      checklist,
      expenses: initialExpenses,
      baseCoords,
      currentSpent: initialSpentSum
    };
  }
};
