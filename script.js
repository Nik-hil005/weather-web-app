const API_KEY = "32b9f42ed894bab56dac2f28f2106e33";

const historyContainer = document.getElementById("history");
const weatherInfo = document.getElementById("weatherInfo");
const consoleBox = document.getElementById("console");


let searchHistory = [];

const savedHistory=localStorage.getItem("weatherHistory");

if(savedHistory){
    searchHistory=JSON.parse(savedHistory);
    searchHistory.forEach(city=>createHistoryButton(city));
}

function log(message) {
    const line = document.createElement("div");
    line.textContent = message;
    consoleBox.appendChild(line);
    consoleBox.scrollTop = consoleBox.scrollHeight;
}

async function fetchWeather(city) {
    log("[ASYNC] Fetching from OpenWeatherMap...");

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City not found");
    }

    const data = await response.json();

    return {
        city: data.name + ", " + data.sys.country,
        temp: data.main.temp + " °C",
        weather: data.weather[0].description,
        humidity: data.main.humidity + " %",
        wind: data.wind.speed + " m/s"
    };
}

async function searchWeather(cityFromHistory) {
    const cityInput = document.getElementById("cityInput");
    const city = cityFromHistory || cityInput.value.trim();
    if (!city) return;

    log("[Sync] Start");
    log("[Async] Calling OpenWeather");

    
    try {
        const data = await fetchWeather(city);
        log("[Async] Data received");
        addToHistory(city);
        updateWeatherUI(data);
    } catch (error) {
        log("[Error] " + error.message);
        alert("City not found!");
    }

    cityInput.value = "";
}

function updateWeatherUI(data) {
    weatherInfo.innerHTML = `
        <div class="weather-row"><span>City</span><span>${data.city}</span></div>
        <div class="weather-row"><span>Temp</span><span>${data.temp}</span></div>
        <div class="weather-row"><span>Weather</span><span>${data.weather}</span></div>
        <div class="weather-row"><span>Humidity</span><span>${data.humidity}</span></div>
        <div class="weather-row"><span>Wind</span><span>${data.wind}</span></div>
    `;
}

function createHistoryButton(city) {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = () => searchWeather(city);
    historyContainer.appendChild(btn);
}

function addToHistory(city) {
    if (searchHistory.includes(city)) return;
    searchHistory.push(city);
    localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
    createHistoryButton(city)
    
}

function clearHistory() {
    searchHistory = [];
    localStorage.removeItem("weatherHistory")

    historyContainer.innerHTML = "";
    consoleBox.innerHTML = "";
    weatherInfo.innerHTML = "";
    log("[System] History cleared");
}

document.getElementById("form").addEventListener("submit", function(e){
    e.preventDefault();
});

