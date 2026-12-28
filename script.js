async function getWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('не удалось получить прогноз погоды');
    }

    const data = await response.json();

    return data.daily;
}
