const PREFERENCE_API_URL = "http://localhost:8080/api/preferences/suggest";

let currentCity = "";
let currentWeatherCondition = "";
let currentConditionKey = "";
let currentTempC = null;
let latestForecastDays = [];
let sweetMessageSeed = 0;
let alertCitySubmitted = false;
let alertTargetCity = "";
let alertCityConditionKey = "CLOUDY";
let alertCityWeatherSummary = "";

const SWEET_WEATHER_ALERTS = {
    TOO_SUNNY: {
        title: "Too Sunny Alert",
        emoji: "🌞",
        messages: [
            "The sun is sending extra golden hugs today! Drink cool water, wear sunscreen, and shine bright without burning out 🌻✨",
            "Bright, happy skies ahead! Grab your sunglasses, stay hydrated, and let a little sunshine lift your heart ☀️💛",
            "So much warm sunlight today—remember to pause in the shade and sip something refreshing so you stay happy and cool 🥤🌼"
        ]
    },
    TOO_RAINY: {
        title: "Too Rainy Alert",
        emoji: "🌧️",
        messages: [
            "The clouds are pouring sweet lullabies today! Carry an umbrella, take gentle steps, and treat yourself to something warm ☔💛",
            "Raindrops are tapping a cozy rhythm—stay dry, smile at the fresh breeze, and give yourself extra travel time 🌦️☕",
            "A rainy day is nature's quiet reset button—keep cozy, watch your step on wet paths, and stay warm inside 🌂💧"
        ]
    },
    TOO_COLD: {
        title: "Too Cold Alert",
        emoji: "🧣",
        messages: [
            "It's chilly outside today—wrap up warm like a cozy hug, sip something comforting, and take care of yourself ❄️🤍",
            "Crisp, cold air is in the mood for soft sweaters and warm drinks—stay snug and keep your spirit bright ☃️☕",
            "Brrr, a frosty breeze is blowing! Layer up nicely and protect your warmth before stepping out 🧤✨"
        ]
    },
    CLOUDY: {
        title: "Cloudy & Calm Alert",
        emoji: "⛅",
        messages: [
            "Soft clouds are buffering the bright sun for you today—a gentle, easygoing sky to take things at your own pace ☁️🌿",
            "Calm overcast skies make for a peaceful day—carry a light layer just in case and enjoy the quiet breeze 🌤️💙"
        ]
    },
    STORMY: {
        title: "Stormy Weather Alert",
        emoji: "⛈️",
        messages: [
            "Thunder and gusts are making a dramatic entrance—stay safe indoors, charge your phone, and let the storm pass peacefully ⚡🏠",
            "Wild weather outside calls for calm and safety inside—skip risky trips and stay snug until skies clear 🌩️🛡️"
        ]
    }
};

const SPECIFIC_REAL_PLACES = [
    { placeName: "Semmozhi Poonga", locationArea: "Cathedral Road, Chennai", cities: ["chennai"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    { placeName: "Adyar Eco Park (Tholkappia Poonga)", locationArea: "Adyar, Chennai", cities: ["chennai"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy", accountabilityNote: "Set a simple screen-free family hour and carry reusable water bottles." },
    { placeName: "Besant Nagar (Elliot's) Beach", locationArea: "Besant Nagar, Chennai", cities: ["chennai"], placeCategory: "Coastal & Waterfront", mood: "Relax", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Mild", accountabilityNote: "Agree on a clear wind-down time before sunset so everyone heads back safely." },
    { placeName: "Connemara Public Library", locationArea: "Egmore, Chennai", cities: ["chennai"], placeCategory: "Libraries & Reading Lounges", mood: "Relax", activityType: "Indoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Commit to 40 quiet pages with your phone on silent before checking messages." },
    { placeName: "Amethyst Cafe", locationArea: "Royapettah, Chennai", cities: ["chennai"], placeCategory: "Cafes & Lounges", mood: "Relax", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Cloudy, Hot", accountabilityNote: "Pick one meaningful conversation topic and keep spending inside your planned budget." },
    { placeName: "Government Museum Chennai", locationArea: "Egmore, Chennai", cities: ["chennai"], placeCategory: "Museums & Galleries", mood: "Relax", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    { placeName: "Pulicat Lake Bird Sanctuary", locationArea: "Pulicat, Chennai", cities: ["chennai"], placeCategory: "Nature Trails & Lakes", mood: "Adventure", activityType: "Outdoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Cloudy, Mild, Sunny", accountabilityNote: "Check daylight return timing and pack snacks + cap before starting the trail." },
    { placeName: "St. Thomas Mount", locationArea: "St. Thomas Mount, Chennai", cities: ["chennai"], placeCategory: "Viewpoints & Heritage", mood: "Adventure", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Sunny", accountabilityNote: "Track your step count on the climb and stay on marked paths." },
    { placeName: "DakshinaChitra Heritage Museum", locationArea: "Muttukadu, ECR, Chennai", cities: ["chennai"], placeCategory: "Museums & Galleries", mood: "Adventure", activityType: "Outdoor", companionType: "Family", budgetTier: "Moderate", weatherFit: "Cloudy, Sunny", accountabilityNote: "Plan shade breaks every 45 minutes and let each family member pick one craft spot." },
    { placeName: "Phoenix Marketcity", locationArea: "Velachery, Chennai", cities: ["chennai"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." },
    { placeName: "VR Chennai", locationArea: "Anna Nagar, Chennai", cities: ["chennai"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Family", budgetTier: "Premium", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Warm up for 5 minutes first and book slots in advance to avoid waiting." },
    { placeName: "Cholamandal Artists' Village", locationArea: "Injambakkam, Chennai", cities: ["chennai"], placeCategory: "Museums & Galleries", mood: "Adventure", activityType: "Indoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Cloudy", accountabilityNote: "Ask one artist about their process—small curiosity steps build momentum." },
    { placeName: "Chetpet Eco Park", locationArea: "Chetpet, Chennai", cities: ["chennai"], placeCategory: "Parks & Gardens", mood: "Depressed", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild", accountabilityNote: "No pressure to fix everything today—just step outside for 15 minutes of fresh air." },
    { placeName: "Higginbothams Bookstore", locationArea: "Anna Salai, Chennai", cities: ["chennai"], placeCategory: "Libraries & Reading Lounges", mood: "Depressed", activityType: "Indoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Give yourself permission to browse slowly without judging your energy level." },
    { placeName: "Kalakshetra Foundation", locationArea: "Thiruvanmiyur, Chennai", cities: ["chennai"], placeCategory: "Parks & Gardens", mood: "Depressed", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild", accountabilityNote: "Let a trusted friend know you want low-pressure company, not forced cheerfulness." },
    { placeName: "Ratna Cafe", locationArea: "Triplicane, Chennai", cities: ["chennai"], placeCategory: "Cafes & Lounges", mood: "Depressed", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Cloudy, Hot", accountabilityNote: "Eat a small regular meal or warm drink so low blood sugar doesn't worsen low mood." },

    { placeName: "Anna Science Centre Planetarium & Park", locationArea: "Mannarpuram, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy", accountabilityNote: "Set a simple screen-free family hour and carry reusable water bottles." },
    { placeName: "Kallanai Dam & Riverside Park", locationArea: "Kallanai, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Coastal & Waterfront", mood: "Relax", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Mild", accountabilityNote: "Agree on a clear wind-down time before sunset so everyone heads back safely." },
    { placeName: "Rockfort Ucchi Pillayar Temple", locationArea: "Rockfort, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Viewpoints & Heritage", mood: "Adventure", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Sunny", accountabilityNote: "Track your step count on the climb and stay on marked paths." },
    { placeName: "Government Museum Tiruchirappalli", locationArea: "Rani Mangammal Mahal, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Museums & Galleries", mood: "Relax", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    { placeName: "Femina Shopping Mall", locationArea: "Sastri Road, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." },
    { placeName: "Butterfly Park Trichy", locationArea: "Srirangam, Tiruchirappalli", cities: ["trichy", "tiruchirappalli"], placeCategory: "Nature Trails & Lakes", mood: "Depressed", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild", accountabilityNote: "No pressure to fix everything today—just step outside for 15 minutes of fresh air." },

    { placeName: "Cubbon Park", locationArea: "Kasturba Road, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    { placeName: "Lalbagh Botanical Garden", locationArea: "Mavalli, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy", accountabilityNote: "Set a simple screen-free family hour and carry reusable water bottles." },
    { placeName: "State Central Library (Sarkari Pustakalaya)", locationArea: "Cubbon Park, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Libraries & Reading Lounges", mood: "Relax", activityType: "Indoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Commit to 40 quiet pages with your phone on silent before checking messages." },
    { placeName: "Nandi Hills", locationArea: "Chikkaballapur / North of Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Viewpoints & Heritage", mood: "Adventure", activityType: "Outdoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Cloudy, Windy, Sunny", accountabilityNote: "Check daylight return timing and pack snacks + cap before starting the trail." },
    { placeName: "Visvesvaraya Industrial & Technological Museum", locationArea: "Kasturba Road, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Museums & Galleries", mood: "Adventure", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Cloudy", accountabilityNote: "Plan shade breaks every 45 minutes and let each family member pick one craft spot." },
    { placeName: "Phoenix Marketcity Bengaluru", locationArea: "Whitefield, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." },
    { placeName: "Blossom Book House", locationArea: "Church Street, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Libraries & Reading Lounges", mood: "Depressed", activityType: "Indoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Give yourself permission to browse slowly without judging your energy level." },
    { placeName: "Ulsoor Lake Walk", locationArea: "Halasuru, Bengaluru", cities: ["bengaluru", "bangalore"], placeCategory: "Nature Trails & Lakes", mood: "Depressed", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild", accountabilityNote: "Let a trusted friend know you want low-pressure company, not forced cheerfulness." },

    { placeName: "Marine Drive Promenade", locationArea: "Netaji Subhash Chandra Bose Road, Mumbai", cities: ["mumbai"], placeCategory: "Coastal & Waterfront", mood: "Relax", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Mild", accountabilityNote: "Agree on a clear wind-down time before sunset so everyone heads back safely." },
    { placeName: "Sanjay Gandhi National Park", locationArea: "Borivali East, Mumbai", cities: ["mumbai"], placeCategory: "Nature Trails & Lakes", mood: "Adventure", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild, Sunny", accountabilityNote: "Check daylight return timing and pack snacks + cap before starting the trail." },
    { placeName: "Chhatrapati Shivaji Maharaj Vastu Sangrahalaya", locationArea: "Fort, Mumbai", cities: ["mumbai"], placeCategory: "Museums & Galleries", mood: "Relax", activityType: "Indoor", companionType: "Family", budgetTier: "Moderate", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    { placeName: "Horniman Circle Gardens", locationArea: "Fort, Mumbai", cities: ["mumbai"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    { placeName: "Phoenix Palladium", locationArea: "Lower Parel, Mumbai", cities: ["mumbai"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Family", budgetTier: "Premium", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Warm up for 5 minutes first and book slots in advance to avoid waiting." },
    { placeName: "Kitab Khana", locationArea: "Fort, Mumbai", cities: ["mumbai"], placeCategory: "Libraries & Reading Lounges", mood: "Depressed", activityType: "Indoor", companionType: "Solo", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Give yourself permission to browse slowly without judging your energy level." },

    { placeName: "KBR National Park", locationArea: "Jubilee Hills, Hyderabad", cities: ["hyderabad"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    { placeName: "Hussain Sagar Tank Bund", locationArea: "Tank Bund Road, Hyderabad", cities: ["hyderabad"], placeCategory: "Coastal & Waterfront", mood: "Relax", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Mild", accountabilityNote: "Agree on a clear wind-down time before sunset so everyone heads back safely." },
    { placeName: "Salar Jung Museum", locationArea: "Dar-ul-Shifa, Hyderabad", cities: ["hyderabad"], placeCategory: "Museums & Galleries", mood: "Relax", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    { placeName: "Golconda Fort", locationArea: "Ibrahim Bagh, Hyderabad", cities: ["hyderabad"], placeCategory: "Viewpoints & Heritage", mood: "Adventure", activityType: "Outdoor", companionType: "Friends", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Windy, Sunny", accountabilityNote: "Track your step count on the climb and stay on marked paths." },
    { placeName: "AMB Cinemas & Mall", locationArea: "Gachibowli, Hyderabad", cities: ["hyderabad"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." },

    { placeName: "Lodhi Garden", locationArea: "Lodhi Road, New Delhi", cities: ["delhi", "new delhi"], placeCategory: "Parks & Gardens", mood: "Relax", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    { placeName: "National Museum New Delhi", locationArea: "Janpath, New Delhi", cities: ["delhi", "new delhi"], placeCategory: "Museums & Galleries", mood: "Relax", activityType: "Indoor", companionType: "Family", budgetTier: "Budget-Friendly", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    { placeName: "Select CITYWALK", locationArea: "Saket, New Delhi", cities: ["delhi", "new delhi"], placeCategory: "Indoor Activity & Malls", mood: "Adventure", activityType: "Indoor", companionType: "Friends", budgetTier: "Moderate", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." },
    { placeName: "Hauz Khas Lake & Deer Park", locationArea: "Hauz Khas, New Delhi", cities: ["delhi", "new delhi"], placeCategory: "Nature Trails & Lakes", mood: "Depressed", activityType: "Outdoor", companionType: "Solo", budgetTier: "Budget-Friendly", weatherFit: "Cloudy, Mild", accountabilityNote: "No pressure to fix everything today—just step outside for 15 minutes of fresh air." }
];

const SPECIFIC_FALLBACK_BY_CATEGORY = {
    "Parks & Gardens": { placeName: "Central Botanical Garden", zoneLabel: "Main Park District", weatherFit: "Sunny, Cloudy, Breezy", accountabilityNote: "Keep a gentle 25-minute walk without rushing—let calm greenery reset your pace." },
    "Coastal & Waterfront": { placeName: "City Waterfront Esplanade", zoneLabel: "Riverfront / Coastline", weatherFit: "Cloudy, Windy, Mild", accountabilityNote: "Agree on a clear wind-down time before sunset so everyone heads back safely." },
    "Cafes & Lounges": { placeName: "Third Wave Coffee Roasters", zoneLabel: "Central Cafe District", weatherFit: "Rainy, Cloudy, Hot", accountabilityNote: "Pick one meaningful conversation topic and keep spending inside your planned budget." },
    "Libraries & Reading Lounges": { placeName: "Central District Public Library", zoneLabel: "Civic Library Zone", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Commit to 40 quiet pages with your phone on silent before checking messages." },
    "Museums & Galleries": { placeName: "Municipal Art & Heritage Museum", zoneLabel: "Cultural Quarter", weatherFit: "Rainy, Hot", accountabilityNote: "Pace yourselves through two galleries at a time so nobody gets tired." },
    "Nature Trails & Lakes": { placeName: "Lakeside Nature Reserve Trail", zoneLabel: "Lakefront Corridor", weatherFit: "Cloudy, Mild, Sunny", accountabilityNote: "Check daylight return timing and pack snacks + cap before starting the trail." },
    "Viewpoints & Heritage": { placeName: "Heritage Hilltop Viewpoint", zoneLabel: "Historic Ridge", weatherFit: "Cloudy, Windy, Sunny", accountabilityNote: "Track your step count on the climb and stay on marked paths." },
    "Indoor Activity & Malls": { placeName: "City Central Mall & Fun Zone", zoneLabel: "Main Commercial Hub", weatherFit: "Rainy, Hot, Stormy", accountabilityNote: "Set a firm budget cap before buying game credits or food court combos." }
};

function setTextSafe(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function showPage(pageName, button) {
    document.querySelectorAll(".page-section").forEach(sec => sec.classList.add("hidden"));
    const targetSec = document.getElementById(pageName);
    if (targetSec) targetSec.classList.remove("hidden");

    document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
    if (button && button.classList) {
        button.classList.add("active");
    } else {
        document.querySelectorAll(".nav-btn").forEach(btn => {
            const oc = btn.getAttribute("onclick") || "";
            if (oc.includes(`'${pageName}'`) || oc.includes(`"${pageName}"`)) {
                btn.classList.add("active");
            }
        });
    }

    const titles = {
        home: "Weather Dashboard",
        search: "Search Weather",
        forecast: "Weather Forecast",
        alerts: "Weather Alerts",
        recommendations: "Smart Recommendations",
        settings: "Settings"
    };
    if (titles[pageName]) setTextSafe("pageHeading", titles[pageName]);

    if (pageName === "home" && typeof cycloneMap !== "undefined" && cycloneMap) {
        setTimeout(() => cycloneMap.invalidateSize(), 150);
    }
    if (pageName === "forecast") {
        replayForecastAnimations();
    }
    if (pageName === "alerts") {
        renderWeatherAlertsTab();
    }
}

function openPage(pageName) {
    let matchedBtn = null;
    document.querySelectorAll(".nav-btn").forEach(btn => {
        const oc = btn.getAttribute("onclick") || "";
        if (oc.includes(pageName)) matchedBtn = btn;
    });
    showPage(pageName, matchedBtn);
}

function searchFromHome() {
    const input = document.getElementById("homeCityInput");
    const city = input ? input.value.trim() : "";
    if (!city) return;
    currentCity = city;
    loadLiveWeather(currentCity);
}

function searchWeather() {
    const cityEl = document.getElementById("cityInput");
    const city = cityEl ? cityEl.value.trim() : "";
    if (!city) return;
    currentCity = city;
    loadLiveWeather(currentCity);
}

function searchFromPage() {
    const searchInput = document.getElementById("searchCity");
    const city = searchInput ? searchInput.value.trim() : "";
    if (!city) {
        setTextSafe("searchMessage", "Please enter a city name.");
        return;
    }
    currentCity = city;
    setTextSafe("searchMessage", `Fetching live weather for "${city}"...`);
    loadLiveWeather(currentCity, true);
}

function logout() {
    window.location.href = "login.html";
}

function mapToSweetConditionKey(tempC, rainChance, code) {
    if (code >= 95) return "STORMY";
    if ((code >= 51 && code <= 82) || rainChance >= 60) return "TOO_RAINY";
    if (tempC >= 33 || (code === 0 && tempC >= 30)) return "TOO_SUNNY";
    if (tempC <= 18) return "TOO_COLD";
    return "CLOUDY";
}

function wmoLabel(code) {
    if (code === 0) return "Clear & Sunny";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 48) return "Foggy / Overcast";
    if (code <= 67) return "Rainy";
    if (code <= 82) return "Rain Showers";
    if (code >= 95) return "Thunderstorm";
    return "Moderate";
}

function wmoIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code <= 48) return "☁️";
    if (code <= 82) return "🌧️";
    if (code >= 95) return "⛈️";
    return "⛅";
}

async function loadLiveWeather(city, fromSearchPage = false) {
    if (!city || !city.trim()) return;
    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoJson = await geoRes.json();

        let lat = 10.7905, lon = 78.7047, resolvedName = city;
        if (geoJson.results && geoJson.results.length > 0) {
            const g = geoJson.results[0];
            lat = g.latitude;
            lon = g.longitude;
            resolvedName = g.name + (g.country ? ", " + g.country : "");
        }

        const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,precipitation_probability_max&timezone=auto`;
        const wRes = await fetch(wUrl);
        const wJson = await wRes.json();

        const cur = wJson.current || {};
        const daily = wJson.daily || {};
        const rainChance = (daily.precipitation_probability_max && daily.precipitation_probability_max[0]) || 0;
        const label = wmoLabel(cur.weather_code);
        const icon = wmoIcon(cur.weather_code);

        latestRawTempC = Number(cur.temperature_2m);
        latestRawFeelsC = Number(cur.apparent_temperature);
        latestRawWindKmh = Number(cur.wind_speed_10m);
        currentTempC = Math.round(cur.temperature_2m);
        currentWeatherCondition = label;
        currentConditionKey = mapToSweetConditionKey(currentTempC, rainChance, cur.weather_code);

        setTextSafe("locationName", "📍 " + resolvedName);
        setTextSafe("topbarCityLabel", resolvedName);
        setTextSafe("topbarWeatherLabel", `${formatTempDisplay(latestRawTempC)} • ${label}`);
        setTextSafe("forecastCityBadge", resolvedName);
        setTextSafe("prefCityName", resolvedName);
        setTextSafe("prefWeatherText", `${label} (${formatTempDisplay(latestRawTempC)})`);
        setTextSafe("currentTemp", formatTempDisplay(latestRawTempC));
        setTextSafe("currentCondition", label);
        setTextSafe("currentFeelsLike", "Feels like " + formatTempDisplay(latestRawFeelsC));
        setTextSafe("currentWeatherIcon", icon);
        setTextSafe("currentHumidity", (cur.relative_humidity_2m ?? "--") + "%");
        setTextSafe("currentWind", formatWindDisplay(latestRawWindKmh));
        setTextSafe("currentRain", rainChance + "%");

        if (daily.time && Array.isArray(daily.time)) {
            latestForecastDays = daily.time.map((dateStr, idx) => {
                const d = new Date(dateStr + "T00:00:00");
                const dayName = d.toLocaleDateString("en-US", { weekday: "long" });
                const c = daily.weather_code[idx];
                return {
                    day: dayName,
                    temp: Math.round(daily.temperature_2m_max[idx]),
                    label: wmoLabel(c),
                    icon: wmoIcon(c),
                    rain: (daily.precipitation_probability_max && daily.precipitation_probability_max[idx]) || 0
                };
            });
            renderAnimatedForecast(latestForecastDays);
        }

        if (alertCitySubmitted) {
            renderWeatherAlertsTab();
        }

        if (typeof cycloneMap !== "undefined" && cycloneMap) {
            localityCoords = [lat, lon];
            if (!localityMarker) {
                localityMarker = L.marker(localityCoords).addTo(cycloneMap);
            } else {
                localityMarker.setLatLng(localityCoords);
            }
            localityMarker.bindPopup(`<b>📍 ${resolvedName}</b><br>${label}, ${currentTempC}°C`);
        }

        if (fromSearchPage) {
            setTextSafe("searchMessage", `Updated weather for ${resolvedName}: ${currentTempC}°C (${label})`);
        }
    } catch (err) {
        if (fromSearchPage) {
            setTextSafe("searchMessage", `Could not fetch live weather for "${city}". Check network connection.`);
        }
    }
}

function renderWeeklySummaryMessage(days) {
    const summaryEl = document.getElementById("weeklySummaryText");
    if (!summaryEl) return;
    if (!currentCity || !days || days.length === 0) {
        summaryEl.textContent = "Enter a city name to view the weekly weather summary.";
        return;
    }
    const badgeEl = document.getElementById("forecastCityBadge");
    const cityLabel = badgeEl ? badgeEl.textContent : currentCity;
    const highTemp = Math.max(...days.map(d => d.temp));
    const lowTemp = Math.min(...days.map(d => d.temp));
    const maxRain = Math.max(...days.map(d => d.rain || 0));
    const rainyDays = days.filter(d => (d.rain || 0) >= 50).length;

    let rainNote = "mostly dry conditions throughout the week";
    if (rainyDays >= 3 || maxRain >= 70) {
        rainNote = `noticeable rain chances (up to ${maxRain}%) across ${rainyDays} day(s) this week—keep an umbrella handy`;
    } else if (maxRain >= 40) {
        rainNote = `occasional passing showers (up to ${maxRain}% rain chance) during the week`;
    }

    summaryEl.textContent = `Across the week in ${cityLabel}, daytime highs range from ${lowTemp}°C to ${highTemp}°C with ${rainNote}.`;
}

function renderAnimatedForecast(days) {
    const container = document.getElementById("forecastContainer");
    if (!container) return;
    if (!currentCity || !days || days.length === 0) {
        renderWeeklySummaryMessage([]);
        container.innerHTML = "";
        return;
    }

    renderWeeklySummaryMessage(days);

    const maxTemp = Math.max(...days.map(d => d.temp), 35);
    const minTemp = Math.min(...days.map(d => d.temp), 15);
    const span = Math.max(maxTemp - minTemp, 5);

    container.innerHTML = days.map((d, idx) => {
        const pct = Math.max(20, Math.min(100, Math.round(((d.temp - minTemp) / span) * 100)));
        const delayMs = idx * 75;
        return `
            <div class="forecast-card ${idx === 0 ? "selected-day" : ""}" style="animation-delay: ${delayMs}ms;" onclick="selectForecastDay(${idx}, this)">
                <p class="forecast-day-label">${d.day}</p>
                <span class="forecast-anim-icon" style="animation-delay: ${idx * 0.25}s;">${d.icon}</span>
                <h3>${formatTempDisplay(d.temp)}</h3>
                <small>${d.label} • Rain ${d.rain}%</small>
                <div class="temp-bar-track">
                    <div class="temp-bar-fill" style="width: ${pct}%;"></div>
                </div>
            </div>
        `;
    }).join("");

    selectForecastDay(0);
}

function selectForecastDay(index, cardEl = null) {
    const day = latestForecastDays[index];
    if (!day) return;

    document.querySelectorAll(".forecast-card").forEach(c => c.classList.remove("selected-day"));
    if (cardEl) {
        cardEl.classList.add("selected-day");
    } else {
        const allCards = document.querySelectorAll(".forecast-card");
        if (allCards[index]) allCards[index].classList.add("selected-day");
    }

    const badgeEl = document.getElementById("forecastCityBadge");
    const cityText = badgeEl ? badgeEl.textContent : currentCity;

    setTextSafe("spotlightEmoji", day.icon);
    setTextSafe("spotlightTitle", `${day.day} Highlight — ${formatTempDisplay(day.temp)} (${day.label})`);
    setTextSafe("spotlightDesc", `Expected high of ${formatTempDisplay(day.temp)} with ${day.rain}% rain probability in ${cityText}.`);
}

function replayForecastAnimations() {
    if (latestForecastDays.length > 0) {
        renderAnimatedForecast(latestForecastDays);
    }
}

async function triggerAlertForCity() {
    const inputEl = document.getElementById("alertCityInput");
    const city = inputEl ? inputEl.value.trim() : "";
    if (!city) {
        alertCitySubmitted = false;
        renderWeatherAlertsTab();
        return;
    }

    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoJson = await geoRes.json();

        let lat = 10.7905, lon = 78.7047, resolvedName = city;
        if (geoJson.results && geoJson.results.length > 0) {
            const g = geoJson.results[0];
            lat = g.latitude;
            lon = g.longitude;
            resolvedName = g.name + (g.country ? ", " + g.country : "");
        }

        const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=precipitation_probability_max&timezone=auto`;
        const wRes = await fetch(wUrl);
        const wJson = await wRes.json();

        const tempC = Math.round(wJson.current.temperature_2m);
        const code = wJson.current.weather_code;
        const rainChance = (wJson.daily && wJson.daily.precipitation_probability_max && wJson.daily.precipitation_probability_max[0]) || 0;

        alertCitySubmitted = true;
        alertTargetCity = resolvedName;
        alertCityConditionKey = mapToSweetConditionKey(tempC, rainChance, code);
        alertCityWeatherSummary = `${tempC}°C • ${wmoLabel(code)} • Rain ${rainChance}%`;
        sweetMessageSeed = Math.floor(Math.random() * 100);
        renderWeatherAlertsTab();
    } catch (_) {
        alertCitySubmitted = true;
        alertTargetCity = city;
        alertCityConditionKey = currentConditionKey || "CLOUDY";
        alertCityWeatherSummary = currentTempC !== null ? `${currentTempC}°C • ${currentWeatherCondition}` : "Weather Alert";
        sweetMessageSeed += 1;
        renderWeatherAlertsTab();
    }
}

function shuffleSweetAlert() {
    if (!alertCitySubmitted) return;
    sweetMessageSeed += 1;
    renderWeatherAlertsTab();
}

function renderWeatherAlertsTab() {
    const container = document.getElementById("alertsContainer");
    const shuffleBtn = document.getElementById("alertShuffleBtn");
    if (!container) return;

    if (!alertCitySubmitted || !alertTargetCity) {
        if (shuffleBtn) shuffleBtn.disabled = true;
        container.innerHTML = `
            <div class="empty-alert-state">
                <span class="empty-alert-emoji">🏙️</span>
                <h3>No City Entered Yet</h3>
                <p>Type a city name above and click <strong>Check Weather Alert</strong> to see the weather alert for that city.</p>
            </div>
        `;
        return;
    }

    if (shuffleBtn) shuffleBtn.disabled = false;
    const rule = SWEET_WEATHER_ALERTS[alertCityConditionKey] || SWEET_WEATHER_ALERTS.CLOUDY;
    const msgIndex = sweetMessageSeed % rule.messages.length;
    const chosenMessage = rule.messages[msgIndex];

    setTextSafe("homeQuickAlertText", `${rule.emoji} ${alertTargetCity} (${rule.title}): ${chosenMessage}`);

    container.innerHTML = `
        <div class="triggered-sweet-card">
            <div class="sweet-big-emoji">${rule.emoji}</div>
            <div style="flex: 1;">
                <span class="sweet-tag">CITY ALERT • ${alertTargetCity.toUpperCase()} (${alertCityWeatherSummary})</span>
                <h3>${rule.title} ${rule.emoji}</h3>
                <div class="sweet-message-bubble">${chosenMessage}</div>
            </div>
        </div>
    `;
}

async function checkWeatherInPreference() {
    const input = document.getElementById("prefCityInput");
    const city = input ? input.value.trim() : "";
    if (!city) return;
    currentCity = city;
    await loadLiveWeather(currentCity);
}

function getEnteredPreferenceCity() {
    const prefInput = document.getElementById("prefCityInput");
    const typedPrefCity = prefInput ? prefInput.value.trim() : "";
    if (typedPrefCity) return typedPrefCity;
    if (currentCity && currentCity.trim()) return currentCity.trim();
    const badgeEl = document.getElementById("prefCityName");
    const badgeText = badgeEl ? badgeEl.textContent.trim() : "";
    if (badgeText && badgeText !== "No city selected") return badgeText;
    return "";
}

function normalizeCityKey(rawCity) {
    return (rawCity || "").split(",")[0].trim().toLowerCase();
}

function matchesCurrentWeather(item) {
    if (!currentWeatherCondition && currentTempC === null) return true;
    const fit = (item.weatherFit || "").toLowerCase();
    const cond = (currentWeatherCondition || "").toLowerCase();

    if (currentConditionKey === "TOO_RAINY" || cond.includes("rain") || cond.includes("shower")) {
        return item.activityType === "Indoor" || fit.includes("rain");
    }
    if (currentConditionKey === "STORMY" || cond.includes("thunder")) {
        return item.activityType === "Indoor" || fit.includes("storm");
    }
    if (currentConditionKey === "TOO_SUNNY" || (typeof currentTempC === "number" && currentTempC >= 33)) {
        return item.activityType === "Indoor" || fit.includes("sunny") || fit.includes("hot");
    }
    if (currentConditionKey === "TOO_COLD" || (typeof currentTempC === "number" && currentTempC <= 18)) {
        return item.activityType === "Indoor" || fit.includes("mild") || fit.includes("cloudy");
    }
    return fit.includes("cloudy") || fit.includes("mild") || fit.includes("breezy") || fit.includes("sunny") || item.activityType === "Indoor";
}

function pickCuratedCityPlace(targetCity, mood, activityType, companionType, placeCategory, budgetTier) {
    const cityKey = normalizeCityKey(targetCity);
    const cityMatches = SPECIFIC_REAL_PLACES.filter(p => p.cities.includes(cityKey));
    const catOk = item => placeCategory === "All Categories" || item.placeCategory === placeCategory;
    const weatherOk = item => matchesCurrentWeather(item);

    const searchPool = (pool) => {
        let m = pool.filter(i => catOk(i) && weatherOk(i) && i.mood === mood && i.activityType === activityType && i.companionType === companionType && i.budgetTier === budgetTier);
        if (m.length === 0) m = pool.filter(i => catOk(i) && weatherOk(i) && i.mood === mood && i.activityType === activityType);
        if (m.length === 0) m = pool.filter(i => catOk(i) && weatherOk(i) && i.mood === mood);
        if (m.length === 0) m = pool.filter(i => catOk(i) && i.mood === mood);
        if (m.length === 0) m = pool.filter(i => catOk(i));
        if (m.length === 0) m = pool.filter(i => i.mood === mood);
        return m;
    };

    if (cityMatches.length > 0) {
        const found = searchPool(cityMatches);
        if (found.length > 0) return found[Math.floor(Math.random() * found.length)];
        return cityMatches[Math.floor(Math.random() * cityMatches.length)];
    }

    const fb = SPECIFIC_FALLBACK_BY_CATEGORY[placeCategory] || SPECIFIC_FALLBACK_BY_CATEGORY["Parks & Gardens"];
    const cityLabel = targetCity ? targetCity.split(",")[0].trim() : "Selected City";
    return {
        placeName: fb.placeName,
        locationArea: `${fb.zoneLabel}, ${cityLabel}`,
        placeCategory: placeCategory === "All Categories" ? "Parks & Gardens" : placeCategory,
        mood,
        activityType,
        companionType,
        budgetTier,
        weatherFit: fb.weatherFit,
        accountabilityNote: fb.accountabilityNote
    };
}

async function fetchRealPlaceFromGeo(city, placeCategory, mood, activityType, companionType, budgetTier) {
    const categoryQueryMap = {
        "Parks & Gardens": "park garden",
        "Coastal & Waterfront": "beach waterfront",
        "Cafes & Lounges": "cafe coffee",
        "Libraries & Reading Lounges": "library bookstore",
        "Museums & Galleries": "museum gallery",
        "Nature Trails & Lakes": "lake trail park",
        "Viewpoints & Heritage": "fort viewpoint heritage",
        "Indoor Activity & Malls": "mall shopping"
    };
    const qCat = categoryQueryMap[placeCategory] || (activityType === "Indoor" ? "cafe museum mall" : "park garden");
    const queryStr = `${qCat} in ${city}`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(queryStr)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Nominatim lookup failed");
    const results = await res.json();
    if (!Array.isArray(results) || results.length === 0) throw new Error("No real place found");

    const picked = results[Math.floor(Math.random() * results.length)];
    const parts = (picked.display_name || "").split(",").map(s => s.trim()).filter(Boolean);
    const exactName = parts[0] || picked.name;
    const areaPart = parts.slice(1, 3).join(", ") || city;
    const fb = SPECIFIC_FALLBACK_BY_CATEGORY[placeCategory] || SPECIFIC_FALLBACK_BY_CATEGORY["Parks & Gardens"];

    return {
        placeName: exactName,
        locationArea: areaPart.includes(city) ? areaPart : `${areaPart}, ${city}`,
        placeCategory,
        mood,
        activityType,
        companionType,
        budgetTier,
        weatherFit: fb.weatherFit,
        accountabilityNote: fb.accountabilityNote
    };
}

async function getSuggestion() {
    const moodEl = document.getElementById("moodInput");
    const activityEl = document.getElementById("activityInput");
    const withEl = document.getElementById("withInput");
    const catEl = document.getElementById("placeCategoryInput");
    const budgetEl = document.getElementById("budgetInput");

    const mood = moodEl ? moodEl.value : "Relax";
    const activityType = activityEl ? activityEl.value : "Outdoor";
    const companionType = withEl ? withEl.value : "Solo";
    const placeCategory = catEl ? catEl.value : "All Categories";
    const budgetTier = budgetEl ? budgetEl.value : "Budget-Friendly";
    const targetCity = getEnteredPreferenceCity();

    try {
        if (targetCity) {
            const livePlace = await Promise.race([
                fetchRealPlaceFromGeo(targetCity, placeCategory, mood, activityType, companionType, budgetTier),
                new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 2500))
            ]);
            if (livePlace && livePlace.placeName) {
                renderSuggestion(livePlace);
                return;
            }
        }
    } catch (_) {
        // Use curated specific real places immediately
    }

    const picked = pickCuratedCityPlace(targetCity, mood, activityType, companionType, placeCategory, budgetTier);
    renderSuggestion(picked);
}

function renderSuggestion(item) {
    const box = document.getElementById("suggestionResult");
    if (!box) return;
    box.classList.remove("hidden");
    const enteredCity = getEnteredPreferenceCity();
    const badgeEl = document.getElementById("prefCityName");
    const activeCity = enteredCity || (badgeEl ? badgeEl.textContent : "No city selected");
    const prefWeatherEl = document.getElementById("prefWeatherText");
    const activeWeather = (currentWeatherCondition && currentTempC !== null)
        ? `${currentWeatherCondition} (${currentTempC}°C)`
        : (prefWeatherEl ? prefWeatherEl.textContent : "--");

    box.innerHTML = `
        <div class="result-tags">
            <span class="tag">Mood: ${item.mood}</span>
            <span class="tag">Activity: ${item.activityType}</span>
            <span class="tag">With: ${item.companionType}</span>
            <span class="tag">Category: ${item.placeCategory}</span>
            <span class="tag">Budget: ${item.budgetTier}</span>
        </div>
        <h3>Random Pick: ${item.placeName}</h3>
        <p class="result-meta"><strong>Area:</strong> ${item.locationArea} • <strong>Best Weather Fit:</strong> ${item.weatherFit} (Live in ${activeCity}: ${activeWeather})</p>
        <div class="note-box">
            <strong>Accountability Note (${item.mood}):</strong> ${item.accountabilityNote}
        </div>
    `;
}

/* Enhanced Cyclone & Live Radar Map */
let cycloneMap = null;
let cycloneLayerGroup = null;
let localityMarker = null;
let stormTrackMarker = null;
let stormAnimTimer = null;
let isSimulationVisible = true;

const cycloneCenterCoords = [13.2, 84.8];
let localityCoords = [10.7905, 78.7047];
const stormPathCoords = [
    [10.5, 88.2],
    [11.8, 86.5],
    [13.2, 84.8],
    [14.4, 83.1],
    [15.6, 81.4]
];

function initCycloneMap() {
    try {
        const el = document.getElementById("cycloneMap");
        if (!el || typeof L === "undefined") return;

        cycloneMap = L.map("cycloneMap").setView([12.6, 83.2], 6);

        const esriLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
            maxZoom: 19,
            attribution: "Tiles &copy; Esri"
        });

        const cartoLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
            subdomains: "abcd",
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
        });

        esriLayer.addTo(cycloneMap);
        esriLayer.on("tileerror", () => {
            cycloneMap.removeLayer(esriLayer);
            cartoLayer.addTo(cycloneMap);
        });

        fetch("https://api.rainviewer.com/public/weather-maps.json")
            .then(r => r.json())
            .then(d => {
                if (d && d.radar && d.radar.past && d.radar.past.length > 0) {
                    const frame = d.radar.past[d.radar.past.length - 1];
                    const radarUrl = `${d.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
                    L.tileLayer(radarUrl, {
                        opacity: 0.55,
                        zIndex: 10,
                        maxNativeZoom: 7,
                        attribution: "Radar: RainViewer"
                    }).addTo(cycloneMap);
                }
            })
            .catch(() => {});

        localityMarker = null;
        cycloneLayerGroup = L.layerGroup().addTo(cycloneMap);
        buildCycloneTrack();
    } catch (_) {
        // Map initialization should never break UI tabs or weather loading
    }
}

function buildCycloneTrack() {
    if (!cycloneLayerGroup || typeof L === "undefined") return;
    cycloneLayerGroup.clearLayers();

    L.polyline(stormPathCoords, {
        color: "#e53935",
        weight: 3,
        dashArray: "8, 8"
    }).addTo(cycloneLayerGroup);

    L.circle(cycloneCenterCoords, {
        radius: 170000,
        color: "#fb8c00",
        fillColor: "#fb8c00",
        fillOpacity: 0.14,
        weight: 1.5
    }).addTo(cycloneLayerGroup);

    L.circle(cycloneCenterCoords, {
        radius: 85000,
        color: "#e53935",
        fillColor: "#e53935",
        fillOpacity: 0.24,
        weight: 2
    }).addTo(cycloneLayerGroup);

    const eyeIcon = L.divIcon({
        className: "",
        html: '<div class="cyclone-eye-icon">🌀</div>',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });

    stormTrackMarker = L.marker(cycloneCenterCoords, { icon: eyeIcon })
        .addTo(cycloneLayerGroup)
        .bindPopup("<b>🌀 Cyclone Eye</b><br>13.2°N, 84.8°E • Wind 115 km/h • 982 hPa");

    const stepLabels = ["T-24h", "T-12h", "Current Eye", "Forecast +12h", "Forecast +24h"];
    stormPathCoords.forEach((pt, idx) => {
        if (idx === 2) return;
        L.circleMarker(pt, {
            radius: 5,
            color: "#07517c",
            fillColor: idx < 2 ? "#8293a1" : "#e53935",
            fillOpacity: 0.9
        })
        .addTo(cycloneLayerGroup)
        .bindPopup(`<b>${stepLabels[idx]}</b><br>Lat: ${pt[0]}°, Lon: ${pt[1]}°`);
    });
}

function animateStormPath() {
    if (!cycloneMap || !stormTrackMarker) return;
    if (stormAnimTimer) clearInterval(stormAnimTimer);

    let step = 0;
    const stepNames = ["T-24h Origin", "T-12h Intensifying", "Current Eye", "Forecast +12h NW", "Forecast +24h Approach"];
    stormAnimTimer = setInterval(() => {
        const coord = stormPathCoords[step];
        stormTrackMarker.setLatLng(coord).bindPopup(`<b>🌀 ${stepNames[step]}</b><br>Lat: ${coord[0]}°, Lon: ${coord[1]}°`).openPopup();
        setTextSafe("cycloneStatusText", `Tracking Cyclone Path: ${stepNames[step]} (${coord[0]}°N, ${coord[1]}°E)`);
        step += 1;
        if (step >= stormPathCoords.length) {
            clearInterval(stormAnimTimer);
            setTextSafe("cycloneStatusText", "Bay of Bengal Live Radar & Simulated Cyclone Track");
        }
    }, 900);
}

function focusCycloneBasin() {
    if (cycloneMap) cycloneMap.flyTo(cycloneCenterCoords, 6);
}

function focusLocality() {
    if (cycloneMap) {
        cycloneMap.flyTo(localityCoords, 8);
        if (localityMarker) localityMarker.openPopup();
    }
}

function toggleCycloneSimulation() {
    if (!cycloneMap) return;
    if (!cycloneLayerGroup && typeof L !== "undefined") {
        cycloneLayerGroup = L.layerGroup().addTo(cycloneMap);
        buildCycloneTrack();
    }
    const btn = document.getElementById("toggleSimBtn");
    const hasLayer = cycloneLayerGroup && cycloneMap.hasLayer(cycloneLayerGroup);

    if (hasLayer) {
        cycloneMap.removeLayer(cycloneLayerGroup);
        if (btn) btn.textContent = "Show Storm Track";
        isSimulationVisible = false;
    } else {
        if (cycloneLayerGroup) {
            cycloneLayerGroup.addTo(cycloneMap);
            buildCycloneTrack();
        }
        if (btn) btn.textContent = "Hide Storm Track";
        isSimulationVisible = true;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initCycloneMap();
    loadSettingsFromStorage();
    renderWeeklySummaryMessage([]);
    renderWeatherAlertsTab();

    const prefCityInput = document.getElementById("prefCityInput");
    if (prefCityInput) {
        prefCityInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                checkWeatherInPreference();
            }
        });
    }
    const homeInput = document.getElementById("homeCityInput");
    if (homeInput) {
        homeInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                searchFromHome();
            }
        });
    }
    const alertInput = document.getElementById("alertCityInput");
    if (alertInput) {
        alertInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                triggerAlertForCity();
            }
        });
    }
});


let appSettings = {
    theme: "light",
    tempUnit: "C",
    windUnit: "kmh",
    defaultCity: "",
    severeAlerts: true,
    radarOverlay: true
};
let latestRawTempC = null;
let latestRawFeelsC = null;
let latestRawWindKmh = null;

function formatTempDisplay(tempC) {
    if (typeof tempC !== "number" || Number.isNaN(tempC)) return "--";
    if (appSettings.tempUnit === "F") {
        return Math.round((tempC * 9) / 5 + 32) + "°F";
    }
    return Math.round(tempC) + "°C";
}

function formatWindDisplay(windKmh) {
    if (typeof windKmh !== "number" || Number.isNaN(windKmh)) return "--";
    if (appSettings.windUnit === "mph") {
        return Math.round(windKmh * 0.621371) + " mph";
    }
    return Math.round(windKmh) + " km/h";
}

function setThemeMode(mode) {
    appSettings.theme = mode === "dark" ? "dark" : "light";
    if (appSettings.theme === "dark") {
        document.body.classList.add("dark-theme");
    } else {
        document.body.classList.remove("dark-theme");
    }
    const lightBtn = document.getElementById("themeLightBtn");
    const darkBtn = document.getElementById("themeDarkBtn");
    if (lightBtn) lightBtn.classList.toggle("active", appSettings.theme === "light");
    if (darkBtn) darkBtn.classList.toggle("active", appSettings.theme === "dark");
    saveSettingsToStorage();
}

function setTempUnit(unit) {
    appSettings.tempUnit = unit === "F" ? "F" : "C";
    const cBtn = document.getElementById("unitCBtn");
    const fBtn = document.getElementById("unitFBtn");
    if (cBtn) cBtn.classList.toggle("active", appSettings.tempUnit === "C");
    if (fBtn) fBtn.classList.toggle("active", appSettings.tempUnit === "F");
    refreshDisplayedUnits();
    saveSettingsToStorage();
}

function setWindUnit(unit) {
    appSettings.windUnit = unit === "mph" ? "mph" : "kmh";
    const kmhBtn = document.getElementById("windKmhBtn");
    const mphBtn = document.getElementById("windMphBtn");
    if (kmhBtn) kmhBtn.classList.toggle("active", appSettings.windUnit === "kmh");
    if (mphBtn) mphBtn.classList.toggle("active", appSettings.windUnit === "mph");
    refreshDisplayedUnits();
    saveSettingsToStorage();
}

function refreshDisplayedUnits() {
    if (latestRawTempC !== null) {
        setTextSafe("currentTemp", formatTempDisplay(latestRawTempC));
        if (currentWeatherCondition) {
            setTextSafe("topbarWeatherLabel", `${formatTempDisplay(latestRawTempC)} • ${currentWeatherCondition}`);
            setTextSafe("prefWeatherText", `${currentWeatherCondition} (${formatTempDisplay(latestRawTempC)})`);
        }
    }
    if (latestRawFeelsC !== null) {
        setTextSafe("currentFeelsLike", "Feels like " + formatTempDisplay(latestRawFeelsC));
    }
    if (latestRawWindKmh !== null) {
        setTextSafe("currentWind", formatWindDisplay(latestRawWindKmh));
    }
    if (latestForecastDays && latestForecastDays.length > 0) {
        renderAnimatedForecast(latestForecastDays);
    }
}

function saveDefaultCitySetting() {
    const inp = document.getElementById("defaultCitySettingInput");
    const city = inp ? inp.value.trim() : "";
    appSettings.defaultCity = city;
    setTextSafe("defaultCityStatus", city ? `Default city set to: ${city}` : "No default city saved yet.");
    saveSettingsToStorage();
    if (city) {
        currentCity = city;
        loadLiveWeather(city);
    }
}

function toggleAlertsSetting(enabled) {
    appSettings.severeAlerts = Boolean(enabled);
    const alertCard = document.getElementById("homeQuickAlertText");
    if (alertCard && alertCard.parentElement) {
        alertCard.parentElement.style.opacity = appSettings.severeAlerts ? "1" : "0.55";
    }
    saveSettingsToStorage();
}

function toggleRadarOverlaySetting(enabled) {
    appSettings.radarOverlay = Boolean(enabled);
    if (typeof cycloneMap !== "undefined" && cycloneMap && cycloneLayerGroup) {
        if (appSettings.radarOverlay) {
            if (!cycloneMap.hasLayer(cycloneLayerGroup)) cycloneLayerGroup.addTo(cycloneMap);
            isSimulationVisible = true;
            setTextSafe("toggleSimBtn", "Hide Storm Track");
        } else {
            if (cycloneMap.hasLayer(cycloneLayerGroup)) cycloneMap.removeLayer(cycloneLayerGroup);
            isSimulationVisible = false;
            setTextSafe("toggleSimBtn", "Show Storm Track");
        }
    }
    saveSettingsToStorage();
}

function resetAllSettings() {
    appSettings = {
        theme: "light",
        tempUnit: "C",
        windUnit: "kmh",
        defaultCity: "",
        severeAlerts: true,
        radarOverlay: true
    };
    const inp = document.getElementById("defaultCitySettingInput");
    if (inp) inp.value = "";
    const alertCb = document.getElementById("severeAlertsToggle");
    if (alertCb) alertCb.checked = true;
    const radarCb = document.getElementById("radarOverlayToggle");
    if (radarCb) radarCb.checked = true;
    setTextSafe("defaultCityStatus", "No default city saved yet.");
    setThemeMode("light");
    setTempUnit("C");
    setWindUnit("kmh");
    toggleAlertsSetting(true);
    toggleRadarOverlaySetting(true);
    saveSettingsToStorage();
}

function saveSettingsToStorage() {
    try {
        localStorage.setItem("weatherlySettingsV4", JSON.stringify(appSettings));
    } catch (_) {}
}

function loadSettingsFromStorage() {
    try {
        const raw = localStorage.getItem("weatherlySettingsV4");
        if (!raw) return;
        const parsed = JSON.parse(raw);
        appSettings = Object.assign({}, appSettings, parsed);
    } catch (_) {}

    setThemeMode(appSettings.theme);
    setTempUnit(appSettings.tempUnit);
    setWindUnit(appSettings.windUnit);
    const inp = document.getElementById("defaultCitySettingInput");
    if (inp && appSettings.defaultCity) inp.value = appSettings.defaultCity;
    setTextSafe("defaultCityStatus", appSettings.defaultCity ? `Default city set to: ${appSettings.defaultCity}` : "No default city saved yet.");
    const alertCb = document.getElementById("severeAlertsToggle");
    if (alertCb) alertCb.checked = appSettings.severeAlerts;
    const radarCb = document.getElementById("radarOverlayToggle");
    if (radarCb) radarCb.checked = appSettings.radarOverlay;
}
