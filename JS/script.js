
let currentWeatherData = null;
let currentDailyData = null;
let currentHourlyData = null;

const cityInput = document.getElementById("cityInput");

// SEARCH CITY
async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        showMessage("Please enter a city name.");
        return;
    }

    try {
        showMessage("Searching city...");

        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City search failed");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            showMessage("City not found!");
            return;
        }

        const location = data.results[0];

        saveHistory(location.name);

await getWeather(
    location.latitude,
    location.longitude,
    location.name,
    location.country || ""
);

    } catch (error) {
        console.error(error);
        showMessage("Unable to search city. Check your internet connection.");
    }
}


// GET WEATHER
async function getWeather(latitude, longitude, city, country) {

    try {
        showMessage("Loading weather...");

        

const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum&timezone=auto&forecast_days=7`;



        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather API error");
        }

        const data = await response.json();

        if (!data.current) {
            throw new Error("Weather data not found");
        }

        const weather = data.current;


currentWeatherData = data.current;
currentDailyData = data.daily;
currentHourlyData = data.hourly;


        document.getElementById("cityName").textContent =
            country ? city + ", " + country : city;

        document.getElementById("date").textContent =
            new Date(weather.time).toLocaleString();

        // document.getElementById("temperature").textContent =
        //     Math.round(weather.temperature_2m) + "°C";
        updateWeatherDisplay();

        document.getElementById("humidity").textContent =
            weather.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            weather.wind_speed_10m + " km/h";

        document.getElementById("feelsLike").textContent =
            Math.round(weather.apparent_temperature) + "°C";

        const info = getWeatherInfo(
            weather.weather_code,
            weather.is_day
        );

        document.getElementById("condition").textContent =
            info.condition;

        document.getElementById("weatherIcon").textContent =
            info.icon;

        // displayForecast(data.daily);
        updateWeatherBackground(weather.weather_code);
        // displayHourly(data.hourly);
        // displayExtraDetails(data.daily);
        updateWeatherDisplay();

        showMessage("");

    } catch (error) {
        console.error(error);
        showMessage("Weather loading failed. Please try again.");
    }
}


// WEATHER INFORMATION
function getWeatherInfo(code, isDay) {

    if (code === 0) {
        return {
            condition: "Clear Sky",
            icon: isDay ? "☀️" : "🌙"
        };
    }

    if (code <= 2) {
        return { condition: "Partly Cloudy", icon: "🌤️" };
    }

    if (code === 3) {
        return { condition: "Cloudy", icon: "☁️" };
    }

    if (code === 45 || code === 48) {
        return { condition: "Foggy", icon: "🌫️" };
    }

    if (code >= 51 && code <= 67) {
        return { condition: "Rain", icon: "🌧️" };
    }

    if (code >= 71 && code <= 77) {
        return { condition: "Snow", icon: "❄️" };
    }

    if (code >= 80 && code <= 82) {
        return { condition: "Rain Showers", icon: "🌦️" };
    }

    if (code >= 85 && code <= 86) {
        return { condition: "Snow Showers", icon: "🌨️" };
    }

    if (code >= 95) {
        return { condition: "Thunderstorm", icon: "⛈️" };
    }

    return { condition: "Unknown", icon: "🌤️" };
}


// 7 DAYS FORECAST
function displayForecast(daily) {

    const forecastDiv = document.getElementById("forecast");

    forecastDiv.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const info = getWeatherInfo(daily.weather_code[i], 1);

        const maxTemp = convertTemperature(daily.temperature_2m_max[i]);
const minTemp = convertTemperature(daily.temperature_2m_min[i]);

        const item = document.createElement("div");

        item.className = "forecast-item";

        item.innerHTML = `
            <span class="forecast-day">
                ${i === 0 ? "Today" : day}
            </span>

            <span class="forecast-icon">${info.icon}</span>

            <span class="forecast-condition">${info.condition}</span>

            <span class="forecast-temp">
                ${maxTemp}° / ${minTemp}°
            </span>
        `;

        forecastDiv.appendChild(item);
    }
}


// CURRENT LOCATION
function getLocation() {

    if (!navigator.geolocation) {
        showMessage("Location is not supported!");
        return;
    }

    showMessage("Getting your location...");

    navigator.geolocation.getCurrentPosition(

        function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            getWeather(
                latitude,
                longitude,
                "My Location",
                ""
            );
        },

        function(error) {

            console.error(error);

            showMessage("Location permission denied or unavailable. Please allow location access.");
        }
    );
}


// SHOW MESSAGE
function showMessage(message) {

    document.getElementById("message").textContent = message;
}


// ENTER KEY
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});



function displayHourly(hourly) {

    const hourlyDiv = document.getElementById("hourlyForecast");

    hourlyDiv.innerHTML = "";

    const currentTime = new Date();

    for (let i = 0; i < hourly.time.length; i++) {

        const time = new Date(hourly.time[i]);

        if (time < currentTime) {
            continue;
        }

        if (hourlyDiv.children.length >= 24) {
            break;
        }

        const hour = time.toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        });

        const temperature = convertTemperature(
    hourly.temperature_2m[i]
);

        const info = getWeatherInfo(
            hourly.weather_code[i],
            1
        );

        const item = document.createElement("div");

        item.className = "hourly-item";

        item.innerHTML = `
            <p>${hour}</p>
            <div class="hourly-icon">${info.icon}</div>
            <h3>${temperature}</h3>
            <p>${info.condition}</p>
        `;

        hourlyDiv.appendChild(item);
    }
}

// additional weather details

function displayExtraDetails(daily) {

    document.getElementById("sunrise").textContent =
        new Date(daily.sunrise[0]).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit"
        });

    document.getElementById("sunset").textContent =
        new Date(daily.sunset[0]).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit"
        });

    document.getElementById("uvIndex").textContent =
        daily.uv_index_max[0];

    document.getElementById("rainfall").textContent =
        daily.precipitation_sum[0] + " mm";
}

// dark mode - light mode toggle


function toggleTheme() {

    const select = document.getElementById("themeSelect");

    select.value =
        document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    applySettings();
}



// SAVE THEME
window.onload = function() {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

        document.getElementById("themeButton").textContent =
            "☀️ Light Mode";
    }
};



// SAVE SEARCH HISTORY
function saveHistory(city) {

    let history = JSON.parse(
        localStorage.getItem("weatherHistory")
    ) || [];

    history = history.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    history.unshift(city);

    history = history.slice(0, 5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(history)
    );

    displayHistory();
}


// DISPLAY HISTORY
function displayHistory() {

    const historyDiv = document.getElementById("historyList");

    const history = JSON.parse(
        localStorage.getItem("weatherHistory")
    ) || [];

    historyDiv.innerHTML = "";

    history.forEach(city => {

        const button = document.createElement("button");

        button.className = "history-item";
        button.textContent = city;

        button.onclick = function() {
            cityInput.value = city;
            searchWeather();
        };

        historyDiv.appendChild(button);

    });
}


// CLEAR HISTORY
function clearHistory() {

    localStorage.removeItem("weatherHistory");

    displayHistory();

}


// LOAD HISTORY
displayHistory();


// animations

function updateWeatherBackground(code) {

    const animation = document.getElementById("weatherAnimation");

    let icons = [];

    if (code === 0) {
        icons = ["☀️", "✨", "☀️", "🌤️"];
    }

    else if (code <= 3) {
        icons = ["☁️", "🌤️", "☁️", "✨"];
    }

    else if (code >= 51 && code <= 82) {
        icons = ["🌧️", "💧", "☔", "🌧️"];
    }

    else if (code >= 95) {
        icons = ["⛈️", "🌧️", "⚡", "☁️"];
    }

    else {
        icons = ["🌤️", "☁️", "✨", "🌤️"];
    }

    animation.innerHTML = "";

    icons.forEach(icon => {

        const span = document.createElement("span");

        span.textContent = icon;

        animation.appendChild(span);

    });
}


// TEMPERATURE CONVERSION
function convertTemperature(value) {

    const unit = document.getElementById("tempUnit").value;

    if (unit === "fahrenheit") {
        return Math.round((value * 9 / 5) + 32) + "°F";
    }

    return Math.round(value) + "°C";
}


// UPDATE WEATHER DISPLAY
function updateWeatherDisplay() {

    if (!currentWeatherData) {
        return;
    }

    const weather = currentWeatherData;

    document.getElementById("temperature").textContent =
        convertTemperature(weather.temperature_2m);

    document.getElementById("feelsLike").textContent =
        convertTemperature(weather.apparent_temperature);

    const windUnit = document.getElementById("windUnit").value;

    let wind = weather.wind_speed_10m;

    if (windUnit === "mph") {
        wind = wind * 0.621371;
    }

    document.getElementById("wind").textContent =
        wind.toFixed(1) + (windUnit === "mph" ? " mph" : " km/h");

    if (currentDailyData) {
        displayForecast(currentDailyData);
        displayExtraDetails(currentDailyData);
    }

    if (currentHourlyData) {
        displayHourly(currentHourlyData);
    }
}


// APPLY SETTINGS
function applySettings() {

    const tempUnit = document.getElementById("tempUnit").value;
    const windUnit = document.getElementById("windUnit").value;
    const theme = document.getElementById("themeSelect").value;

    localStorage.setItem("tempUnit", tempUnit);
    localStorage.setItem("windUnit", windUnit);
    localStorage.setItem("theme", theme);

    document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
    );

    document.getElementById("themeButton").textContent =
        theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";

    updateWeatherDisplay();
}


// LOAD SETTINGS
function loadSettings() {

    const tempUnit = localStorage.getItem("tempUnit") || "celsius";
    const windUnit = localStorage.getItem("windUnit") || "kmh";
    const theme = localStorage.getItem("theme") || "light";

    document.getElementById("tempUnit").value = tempUnit;
    document.getElementById("windUnit").value = windUnit;
    document.getElementById("themeSelect").value = theme;

    document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
    );

    document.getElementById("themeButton").textContent =
        theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}


// LOAD SETTINGS
loadSettings();


function toggleSettings() {

    const settings = document.getElementById("settingsSection");

    settings.classList.toggle("show");

}
