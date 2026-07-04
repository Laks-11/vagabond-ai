const STORAGE_KEY = 'vagabond_ai_trips';

export const storage = {
  /**
   * Fetch all trips from localStorage
   * @returns {Array} Array of trip objects
   */
  getTrips() {
    try {
      const tripsData = localStorage.getItem(STORAGE_KEY);
      return tripsData ? JSON.parse(tripsData) : [];
    } catch (e) {
      console.error('Failed to parse localStorage trips:', e);
      return [];
    }
  },

  /**
   * Save or update a trip in localStorage
   * @param {Object} trip The trip object to store
   */
  saveTrip(trip) {
    if (!trip || !trip.id) return;
    const trips = this.getTrips();
    const index = trips.findIndex(t => t.id === trip.id);
    
    if (index > -1) {
      trips[index] = trip;
    } else {
      trips.push(trip);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  },

  /**
   * Delete a trip from localStorage by ID
   * @param {string} tripId The unique identifier of the trip
   */
  deleteTrip(tripId) {
    if (!tripId) return;
    let trips = this.getTrips();
    trips = trips.filter(t => t.id !== tripId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  },

  /**
   * Get a specific trip by its ID
   * @param {string} tripId The unique identifier of the trip
   * @returns {Object|null} The trip object or null if not found
   */
  getTrip(tripId) {
    const trips = this.getTrips();
    return trips.find(t => t.id === tripId) || null;
  },

  /**
   * Get overall stats across all trips
   * @returns {Object} Stat values (total budget, count, completed tasks)
   */
  getGlobalStats() {
    const trips = this.getTrips();
    let totalBudget = 0;
    let completedTasks = 0;

    trips.forEach(trip => {
      // Calculate total allocated budget
      if (trip.budgetTotal) {
        totalBudget += parseFloat(trip.budgetTotal) || 0;
      }
      
      // Calculate total checked items in packing checklist
      if (trip.checklist) {
        Object.values(trip.checklist).forEach(categoryItems => {
          if (Array.isArray(categoryItems)) {
            completedTasks += categoryItems.filter(item => item.checked).length;
          }
        });
      }
    });

    return {
      totalTrips: trips.length,
      totalBudget,
      completedTasks
    };
  }
};
