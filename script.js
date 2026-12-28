async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`;

    const response = await fetch(url);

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

async function loadWeather(latitude, longitude) {
    const status = document.getElementById('status');
    const forecast = document.getElementById('forecast');

    forecast.replaceChildren();
    status.textContent = 'Загрузка прогноза...';
    status.classList.remove('error');

    try {
        const data = await getWeather(latitude, longitude);

        renderWeather(data);
        status.textContent = '';
    } catch (error) {
        status.textContent = 'Не удалось загрузить прогноз погоды';
        status.classList.add('error');
    }
}

let currentLocation = null;

function getLocation() {
    const status = document.getElementById('status');

    if (!navigator.geolocation) {
        showLocationError();
        return;
    }

    status.textContent = 'Определяем местоположение...';

    navigator.geolocation.getCurrentPosition(
        function (position) {
            currentLocation = {
                name: 'Текущее местоположение',
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            document.getElementById('location-name').textContent =
                currentLocation.name;

            const citySelect = document.getElementById('city-select');
            const option = document.createElement('option');

            option.value = currentLocation.name;
            option.textContent = currentLocation.name;

            citySelect.replaceChildren(option);

            document.getElementById('city-form').hidden = false;

            loadWeather(currentLocation.latitude, currentLocation.longitude);
        },
        showLocationError,
        { timeout: 10000 }
    );
}

function showLocationError() {
    const status = document.getElementById('status');
    status.textContent = 'Геолокация недоступна. Добавьте город вручную.';
    status.classList.add('error');

    document.getElementById('city-form').hidden = false;
}

getLocation();
