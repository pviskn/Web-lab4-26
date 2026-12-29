const availableCities = [
    { name: 'Санкт-Петербург', latitude: 59.9343, longitude: 30.3351 },
    { name: 'Москва', latitude: 55.7558, longitude: 37.6173 },
    { name: 'Казань', latitude: 55.7961, longitude: 49.1064 },
    { name: 'Екатеринбург', latitude: 56.8389, longitude: 60.6057 },
    { name: 'Новосибирск', latitude: 55.0084, longitude: 82.9357 },
    { name: 'Краснодар', latitude: 45.0355, longitude: 38.9753 },
    { name: 'Нижний Новгород', latitude: 56.2965, longitude: 43.9361 },
    { name: 'Сочи', latitude: 43.5855, longitude: 39.7231 },
    { name: 'Калининград', latitude: 54.7104, longitude: 20.4522 },
    { name: 'Владивосток', latitude: 43.1155, longitude: 131.8855 },
    { name: 'Самара', latitude: 53.1959, longitude: 50.1002 },
    { name: 'Омск', latitude: 54.9885, longitude: 73.3242 },
    { name: 'Пермь', latitude: 58.0105, longitude: 56.2502 },
    { name: 'Уфа', latitude: 54.7388, longitude: 55.9721 },
    { name: 'Красноярск', latitude: 56.0153, longitude: 92.8932 },
    { name: 'Чебоксары', latitude: 56.1439, longitude: 47.2489 },
    { name: 'Северодвинск', latitude: 64.5635, longitude: 39.8202 },
    { name: 'Токио', latitude: 35.6762, longitude: 139.6503 }
];

async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`;

    const response = await fetch(url, { cache: 'no-store' });

    if (!response.ok) {
        throw new Error('не удалось получить прогноз погоды');
    }

    const data = await response.json();

    return data.daily;
}

function getWeatherDescription(code) {
    if (code === 0) return 'Ясно';
    if (code === 1 || code === 2) return 'Малооблачно';
    if (code === 3) return 'Пасмурно';
    if (code === 45 || code === 48) return 'Туман';
    if (code >= 51 && code <= 57) return 'Морось';
    if (code >= 61 && code <= 67) return 'Дождь';
    if (code >= 71 && code <= 77) return 'Снег';
    if (code >= 80 && code <= 82) return 'Ливень';
    if (code === 85 || code === 86) return 'Снегопад';
    if (code >= 95 && code <= 99) return 'Гроза';

    return 'Нет данных';
}

function getWeatherIcon(code) {
    if (code === 0) return '☀️';
    if (code === 1 || code === 2) return '🌤️';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 57) return '🌦️';
    if (code >= 61 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77) return '❄️';
    if (code >= 80 && code <= 82) return '🌧️';
    if (code === 85 || code === 86) return '🌨️';
    if (code >= 95 && code <= 99) return '⛈️';

    return '❔';
}

function renderWeather(data) {
    const forecast = document.getElementById('forecast');
    const days = ['Сегодня', 'Завтра', 'Послезавтра'];

    forecast.replaceChildren();

    for (let i = 0; i < data.time.length; i++) {
        const card = document.createElement('article');
        card.className = 'weather-card';

        const day = document.createElement('h3');
        day.textContent = days[i];

        const date = document.createElement('p');
        date.textContent = data.time[i].split('-').reverse().join('.');

        const icon = document.createElement('div');
        icon.className = 'weather-icon';
        icon.textContent = getWeatherIcon(data.weather_code[i]);

        const description = document.createElement('p');
        description.textContent = getWeatherDescription(data.weather_code[i]);

        const max = document.createElement('p');
        max.textContent = `Макс: ${data.temperature_2m_max[i]} °C`;

        const min = document.createElement('p');
        min.textContent = `Мин: ${data.temperature_2m_min[i]} °C`;

        card.append(day, date, icon, description, max, min);
        forecast.append(card);
    }
}

let latestRequest = 0;

async function loadWeather(latitude, longitude) {
    const requestId = ++latestRequest;
    const status = document.getElementById('status');
    const forecast = document.getElementById('forecast');

    forecast.replaceChildren();
    status.textContent = 'Загрузка прогноза...';
    status.classList.remove('error');

    try {
        const data = await getWeather(latitude, longitude);

        if (requestId !== latestRequest) return;

        renderWeather(data);
        status.textContent = '';
    } catch (error) {
        if (requestId !== latestRequest) return;

        status.textContent = 'Не удалось загрузить прогноз погоды';
        status.classList.add('error');
    }
}

let cities = [];
let selectedCity = null;

function renderCitySelect() {
    citySelect.replaceChildren();

    for (const city of cities) {
        const option = document.createElement('option');

        option.value = city.name;
        option.textContent = city.name;

        citySelect.append(option);
    }
}

function addCity(city) {
    cities.push(city);

    renderCitySelect();
    showCity(city);
}

function showCity(city) {
    selectedCity = city;

    refreshBtn.disabled = false;
    citySelect.value = city.name;

    document.getElementById('location-name').textContent = city.name;

    saveCities();
    loadWeather(city.latitude, city.longitude);
}

function getLocation() {
    const status = document.getElementById('status');

    if (!navigator.geolocation) {
        showLocationError();
        return;
    }

    status.textContent = 'Определяем местоположение...';

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const currentLocation = {
                name: 'Текущее местоположение',
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            cityForm.hidden = false;

            addCity(currentLocation);
        },
        showLocationError,
        { timeout: 10000 }
    );
}

function showLocationError() {
    const status = document.getElementById('status');
    status.textContent = 'Геолокация недоступна. Добавьте город вручную.';
    status.classList.add('error');

    cityForm.hidden = false;
}

function fillCityList() {
    const cityList = document.getElementById('city-list');

    for (const city of availableCities) {
        const option = document.createElement('option');
        option.value = city.name;

        cityList.append(option);
    }
}

function saveCities() {
    const data = {
        cities: cities,
        selectedCity: selectedCity.name
    };

    try {
        localStorage.setItem('weatherData', JSON.stringify(data));
    } catch (error) {
        // Приложение продолжает работать, если хранилище недоступно.
    }
}

function restoreCities() {
    try {
        const data = JSON.parse(localStorage.getItem('weatherData'));

        if (!data || !Array.isArray(data.cities) || data.cities.length === 0) {
            return false;
        }

        cities = data.cities;

        renderCitySelect();
        cityForm.hidden = false;

        const city = cities.find(item => item.name === data.selectedCity)
            || cities[0];

        showCity(city);

        return true;
    } catch (error) {
        return false;
    }
}

const cityForm = document.getElementById('city-form');
const cityInput = document.getElementById('city-input');
const cityError = document.getElementById('city-error');
const citySelect = document.getElementById('city-select');
const refreshBtn = document.getElementById('refresh-btn');

cityForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const cityName = cityInput.value.trim().toLowerCase();

    const city = availableCities.find(function (item) {
        return item.name.toLowerCase() === cityName;
    });

    if (!city) {
        cityError.textContent = 'Город не найден. Выберите город из списка.';
        return;
    }

    if (cities.some(item => item.name === city.name)) {
        cityError.textContent = 'Этот город уже добавлен';
        return;
    }

    cityError.textContent = '';
    cityInput.value = '';

    addCity(city);
});

cityInput.addEventListener('input', function () {
    cityError.textContent = '';
});

citySelect.addEventListener('change', function () {
    const city = cities.find(item => item.name === citySelect.value);

    if (city) {
        showCity(city);
    }
});

refreshBtn.addEventListener('click', function () {
    if (selectedCity) {
        loadWeather(selectedCity.latitude, selectedCity.longitude);
    }
});

fillCityList();

if (!restoreCities()) {
    getLocation();
}