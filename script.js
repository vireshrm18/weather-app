// OpenWeather API configuration
const API_KEY = '4cb5c38389c2bd1b812cabd5f1f0198d';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');
const weatherContent = document.getElementById('weatherContent');
const initialState = document.getElementById('initialState');

// Weather data elements
const cityName = document.getElementById('cityName');
const date = document.getElementById('date');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const iconImg = document.getElementById('iconImg');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

// Fetch weather data from API
async function getWeatherData(city) {
    try {
        hideError();
        
        // First try direct city search
        let response = await fetch(
            `${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );

        // If city not found, try with country code for better results
        if (!response.ok && response.status === 404) {
            response = await fetch(
                `${API_URL}?q=${encodeURIComponent(city)},IN&appid=${API_KEY}&units=metric`
            );
        }

        // If still not found, try geocoding to get coordinates
        if (!response.ok && response.status === 404) {
            const geoResponse = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`
            );
            
            if (geoResponse.ok) {
                const geoData = await geoResponse.json();
                if (geoData.length > 0) {
                    const { lat, lon } = geoData[0];
                    response = await fetch(
                        `${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                    );
                }
            }
        }

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Location not found. Try nearby city or district name.');
            } else if (response.status === 401) {
                throw new Error('Invalid API key. Please check your configuration.');
            } else {
                throw new Error('Failed to fetch weather data. Please try again.');
            }
        }

        const data = await response.json();
        displayWeatherData(data);
    } catch (error) {
        showError(error.message);
    }
}

// Display weather data
function displayWeatherData(data) {
    // Update location
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    date.textContent = getCurrentDate();

    // Update temperature
    temp.textContent = `${Math.round(data.main.temp)}°`;
    description.textContent = data.weather[0].description;

    // Update weather icon
    const iconCode = data.weather[0].icon;
    iconImg.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    iconImg.alt = data.weather[0].description;

    // Update details
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;

    // Show weather content and hide initial state
    initialState.classList.add('hide');
    weatherContent.classList.add('show');
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    
    // Hide weather content and show initial state
    weatherContent.classList.remove('show');
    initialState.classList.remove('hide');
}

// Hide error message
function hideError() {
    errorMessage.classList.remove('show');
}

// Get current date formatted
function getCurrentDate() {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return new Date().toLocaleDateString('en-US', options);
}
