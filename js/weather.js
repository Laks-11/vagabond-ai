// Weather Fetching Module (Open-Meteo API Integration)

// WMO Weather Code Translations
const WEATHER_CODES = {
  0: { label: 'Sunny', icon: 'sun', class: 'sunny' },
  1: { label: 'Mainly Clear', icon: 'cloud-sun', class: 'cloudy' },
  2: { label: 'Partly Cloudy', icon: 'cloud-sun', class: 'cloudy' },
  3: { label: 'Overcast', icon: 'cloud', class: 'overcast' },
  45: { label: 'Foggy', icon: 'cloud', class: 'foggy' },
  48: { label: 'Depositing Rime Fog', icon: 'cloud', class: 'foggy' },
  51: { label: 'Light Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
  53: { label: 'Moderate Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
  55: { label: 'Dense Drizzle', icon: 'cloud-drizzle', class: 'rainy' },
  61: { label: 'Slight Rain', icon: 'cloud-rain', class: 'rainy' },
  63: { label: 'Moderate Rain', icon: 'cloud-rain', class: 'rainy' },
  65: { label: 'Heavy Rain', icon: 'cloud-heavy-rain', class: 'heavy-rain' },
  71: { label: 'Slight Snow', icon: 'snowflake', class: 'snowy' },
  73: { label: 'Moderate Snow', icon: 'snowflake', class: 'snowy' },
  75: { label: 'Heavy Snow', icon: 'snowflake', class: 'snowy' },
  80: { label: 'Slight Showers', icon: 'cloud-rain', class: 'rainy' },
  81: { label: 'Moderate Showers', icon: 'cloud-rain', class: 'rainy' },
  82: { label: 'Violent Showers', icon: 'cloud-heavy-rain', class: 'heavy-rain' },
  95: { label: 'Thunderstorm', icon: 'cloud-lightning', class: 'stormy' },
  96: { label: 'Storm with Hail', icon: 'cloud-lightning', class: 'stormy' },
  99: { label: 'Heavy Storm with Hail', icon: 'cloud-lightning', class: 'stormy' }
};

export const weatherManager = {
  /**
   * Fetch 5-day weather data from Open-Meteo or fall back to offline simulation
   * @param {Array<number>} coords Latitude and Longitude [lat, lng]
   * @returns {Promise<Array>} Array of parsed daily forecast objects
   */
  async getForecast(coords) {
    if (!coords || coords.length < 2) return this.getFallbackForecast();

    const [lat, lng] = coords;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      if (!data.daily) throw new Error('Invalid weather data structure');

      const forecast = [];
      const len = Math.min(5, data.daily.time.length);

      for (let i = 0; i < len; i++) {
        const code = data.daily.weathercode[i];
        const meta = WEATHER_CODES[code] || { label: 'Cloudy', icon: 'cloud', class: 'cloudy' };
        
        forecast.push({
          date: data.daily.time[i],
          high: Math.round(data.daily.temperature_2m_max[i]),
          low: Math.round(data.daily.temperature_2m_min[i]),
          precip: data.daily.precipitation_probability_max[i] || 0,
          label: meta.label,
          icon: meta.icon,
          code: code
        });
      }

      return forecast;
    } catch (e) {
      console.warn('Weather fetch failed, falling back to simulated forecast:', e);
      return this.getFallbackForecast();
    }
  },

  /**
   * Generates a realistic mock weather forecast when offline or API limits reached
   */
  getFallbackForecast() {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const today = new Date();
    
    return Array.from({ length: 5 }).map((_, idx) => {
      const forecastDate = new Date(today);
      forecastDate.setDate(today.getDate() + idx);
      
      const isRainy = Math.random() > 0.6;
      const high = 22 + Math.floor(Math.random() * 6);
      const low = 12 + Math.floor(Math.random() * 4);

      return {
        date: forecastDate.toISOString().split('T')[0],
        high,
        low,
        precip: isRainy ? 65 : 10,
        label: isRainy ? 'Scattered Showers' : 'Partly Cloudy',
        icon: isRainy ? 'cloud-rain' : 'cloud-sun',
        code: isRainy ? 80 : 2
      };
    });
  },

  /**
   * Render the forecast in the weather tab
   * @param {Array} forecast Forecast items returned from getForecast
   */
  renderWeather(forecast) {
    const grid = document.getElementById('weather-grid');
    if (!grid) return;

    grid.innerHTML = '';

    let maxPrecip = 0;
    let minTemp = 100;
    let maxTemp = -100;

    forecast.forEach(day => {
      if (day.precip > maxPrecip) maxPrecip = day.precip;
      if (day.low < minTemp) minTemp = day.low;
      if (day.high > maxTemp) maxTemp = day.high;

      const dateObj = new Date(day.date);
      const dayName = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' });

      const card = document.createElement('div');
      card.className = 'weather-day-card glass';
      card.innerHTML = `
        <div class="weather-day-name">${dayName}</div>
        <div class="weather-icon-large">
          <i data-lucide="${day.icon}"></i>
        </div>
        <div style="font-weight: 500; font-size: 0.9rem; margin-top: -0.25rem;">${day.label}</div>
        <div class="weather-temp-row">
          <span class="weather-temp-high">${day.high}°C</span>
          <span class="weather-temp-low">${day.low}°C</span>
        </div>
        <div class="weather-precip">
          <i data-lucide="droplets" style="width: 12px; height: 12px;"></i>
          <span>${day.precip}%</span>
        </div>
      `;

      grid.appendChild(card);
    });

    // Update Advice Banner based on forecast characteristics
    this.updateAdviceBanner(maxPrecip, minTemp, maxTemp);

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  /**
   * Analyze averages to construct advice message
   */
  updateAdviceBanner(maxPrecip, minTemp, maxTemp) {
    const titleEl = document.getElementById('weather-banner-title');
    const descEl = document.getElementById('weather-banner-desc');
    if (!titleEl || !descEl) return;

    let title = 'Ideal Travel Weather Ahead';
    let desc = 'The weather forecast looks temperate and comfortable. Standard packing clothes (layers, light shirt) are recommended.';

    if (maxPrecip > 60) {
      title = 'Wet Weather Alert';
      desc = `Expect precipitation up to ${maxPrecip}%. We strongly recommend adding rain jackets, umbrellas, and waterproof footwear to your packing list.`;
    } else if (minTemp < 10) {
      title = 'Chilly Conditions Expected';
      desc = `Temperatures will drop down to ${minTemp}°C. Ensure you pack warm thermal layers, a winter coat, gloves, and thick socks.`;
    } else if (maxTemp > 32) {
      title = 'High Heat Warning';
      desc = `Peak temperatures will reach up to ${maxTemp}°C. Stay hydrated, pack plenty of light linen clothing, sunglasses, hats, and SPF sun defense.`;
    }

    titleEl.textContent = title;
    descEl.textContent = desc;
  }
};
