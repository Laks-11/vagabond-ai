// Map Module wrapping Leaflet.js map library

let mapInstance = null;
let markerLayer = null;
let routeLine = null;

export const mapManager = {
  /**
   * Initialize Leaflet map instance on specified container
   * @param {string} containerId ID of the HTML element
   * @param {Array<number>} centerCoords Lat/Lng center coordinates [latitude, longitude]
   */
  initMap(containerId, centerCoords) {
    if (!window.L) {
      console.warn('Leaflet.js is not loaded yet.');
      return;
    }

    // If map already exists, just remove and recreate to avoid container reuse errors
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
    }

    try {
      mapInstance = window.L.map(containerId).setView(centerCoords, 12);
      
      // Load OpenStreetMap tiles
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(mapInstance);

      // Create layers for items
      markerLayer = window.L.layerGroup().addTo(mapInstance);
      routeLine = null;
    } catch (e) {
      console.error('Error initializing Leaflet map:', e);
    }
  },

  /**
   * Plot activity markers on map and draw connected path line
   * @param {Array} activities List of activities with coords [lat, lng]
   */
  plotDayActivities(activities) {
    if (!mapInstance || !markerLayer) return;

    // Clear previous markers & paths
    markerLayer.clearLayers();
    if (routeLine) {
      mapInstance.removeLayer(routeLine);
      routeLine = null;
    }

    if (!activities || activities.length === 0) return;

    const coordinates = [];

    // Define custom icon for premium feel
    const pinIcon = window.L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="
        width: 14px;
        height: 14px;
        background: #6366f1;
        border: 2px solid #ffffff;
        border-radius: 50%;
        box-shadow: 0 0 10px rgba(99,102,241,0.8);
      "></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    });

    activities.forEach((activity, idx) => {
      if (activity.coords && Array.isArray(activity.coords)) {
        const [lat, lng] = activity.coords;
        coordinates.push([lat, lng]);

        // Place Marker
        const marker = window.L.marker([lat, lng], { icon: pinIcon })
          .bindPopup(`
            <div style="font-family: 'Inter', sans-serif;">
              <h4 style="color: #6366f1; margin: 0 0 4px 0; font-size: 0.95rem;">${activity.title}</h4>
              <p style="margin: 0 0 4px 0; font-size: 0.8rem; color: #f3f4f6;">Time: ${activity.time}</p>
              <p style="margin: 0; font-size: 0.75rem; color: #9ca3af;">Cost: ${activity.cost > 0 ? '$' + activity.cost : 'Free'}</p>
            </div>
          `);
        
        markerLayer.addLayer(marker);
      }
    });

    // Draw connected routing line if we have multiple locations
    if (coordinates.length > 1) {
      routeLine = window.L.polyline(coordinates, {
        color: '#8b5cf6',
        weight: 3,
        opacity: 0.8,
        dashArray: '5, 8'
      }).addTo(mapInstance);
    }

    // Auto-adjust view boundary to encompass all markers
    if (coordinates.length > 0) {
      try {
        const bounds = window.L.latLngBounds(coordinates);
        mapInstance.fitBounds(bounds, { padding: [40, 40] });
      } catch (err) {
        console.error('Failed to fit boundaries:', err);
      }
    }
  },

  /**
   * Refreshes leaflet map sizing (important when rendering map inside hidden tabs)
   */
  invalidateSize() {
    if (mapInstance) {
      setTimeout(() => {
        mapInstance.invalidateSize();
      }, 100);
    }
  }
};
