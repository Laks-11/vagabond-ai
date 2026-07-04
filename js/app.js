// Main SPA Application Coordinator and Controller
import { storage } from './storage.js';
import { ai, DESTINATION_COORDS } from './ai.js';
import { mapManager } from './map.js';
import { expenseManager } from './expenses.js';
import { weatherManager } from './weather.js';
import { checklistManager } from './checklist.js';
import { collaborationManager } from './collaboration.js';

class VagabondApp {
  constructor() {
    this.activeTrip = null;
    this.activeTab = 'itinerary';
    this.activePackingCategory = 'clothing';
    this.activeItineraryDay = 1;
    
    // Wizard Form State
    this.wizardStep = 1;
    this.wizardData = {
      destination: '',
      startDate: '',
      endDate: '',
      budgetTier: 'moderate',
      interests: []
    };
  }

  /**
   * Start the application and bind event handlers
   */
  init() {
    console.log('Vagabond AI Travel Planner initializing...');
    
    // Check for shared trip deep-link
    const sharedTrip = collaborationManager.parseSharedUrl();
    if (sharedTrip) {
      console.log('Shared trip detected in URL hash. Importing...', sharedTrip);
      // Save it locally so it shows in dashboard list
      storage.saveTrip(sharedTrip);
      this.loadTrip(sharedTrip.id);
    } else {
      // Load standard dashboard
      this.showView('dashboard');
    }

    // Set initial dates in wizard to tomorrow & 4 days later
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const end = new Date(tomorrow);
    end.setDate(end.getDate() + 3);

    const wizStart = document.getElementById('wiz-start');
    const wizEnd = document.getElementById('wiz-end');
    if (wizStart) wizStart.value = tomorrow.toISOString().split('T')[0];
    if (wizEnd) wizEnd.value = end.toISOString().split('T')[0];

    // Render dashboard components
    this.renderDashboard();
    
    // Initial Lucide icons replacement
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Switch high-level view (Dashboard / Trip Detail)
   * @param {string} viewName 'dashboard' | 'trip-detail'
   */
  showView(viewName) {
    const dashView = document.getElementById('view-dashboard');
    const detailView = document.getElementById('view-trip-detail');
    const navDash = document.getElementById('nav-dash');
    const navActive = document.getElementById('nav-active-trip');
    const mNavDash = document.getElementById('m-nav-dash');
    const mNavActive = document.getElementById('m-nav-active');

    // Remove active classes
    dashView.classList.remove('active');
    detailView.classList.remove('active');
    if (navDash) navDash.classList.remove('active');
    if (navActive) navActive.classList.remove('active');
    if (mNavDash) mNavDash.classList.remove('active');
    if (mNavActive) mNavActive.classList.remove('active');

    if (viewName === 'dashboard') {
      dashView.classList.add('active');
      if (navDash) navDash.classList.add('active');
      if (mNavDash) mNavDash.classList.add('active');
      this.renderDashboard();
    } else if (viewName === 'trip-detail') {
      detailView.classList.add('active');
      if (navActive) {
        navActive.style.display = 'block';
        navActive.classList.add('active');
      }
      if (mNavActive) {
        mNavActive.style.display = 'flex';
        mNavActive.classList.add('active');
      }
      
      // Default to itinerary tab
      this.switchTab('itinerary');
    }
  }

  /**
   * Render dashboard stats and trips grid
   */
  renderDashboard() {
    const stats = storage.getGlobalStats();
    
    // Update stat numbers
    const statsTrips = document.getElementById('stats-total-trips');
    const statsBudget = document.getElementById('stats-total-budget');
    const statsTasks = document.getElementById('stats-completed-tasks');
    
    if (statsTrips) statsTrips.textContent = stats.totalTrips;
    if (statsBudget) statsBudget.textContent = `$${stats.totalBudget.toLocaleString()}`;
    if (statsTasks) statsTasks.textContent = stats.completedTasks;

    // Render trips grid
    const tripsGrid = document.getElementById('trips-grid');
    if (!tripsGrid) return;

    const trips = storage.getTrips();
    if (trips.length === 0) {
      tripsGrid.innerHTML = `
        <div class="empty-state glass" style="grid-column: 1 / -1;">
          <div class="empty-icon"><i data-lucide="map-pin"></i></div>
          <h3>No trips scheduled yet</h3>
          <p>Generate a customized, day-by-day roadmap using our smart generator.</p>
          <button class="btn btn-primary" onclick="app.openWizard()">
            <i data-lucide="sparkles"></i> Let's Get Started
          </button>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    tripsGrid.innerHTML = '';
    trips.forEach(trip => {
      // Determine status badge
      const today = new Date().toISOString().split('T')[0];
      let status = 'Upcoming';
      let statusClass = 'upcoming';

      if (today >= trip.startDate && today <= trip.endDate) {
        status = 'Active';
        statusClass = 'active';
      } else if (today > trip.endDate) {
        status = 'Past';
        statusClass = 'past';
      }

      // Format Date string
      const startFmt = new Date(trip.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const endFmt = new Date(trip.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      const lengthDays = Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)) + 1;

      // Select random visual thumbnail placeholder
      const destNorm = trip.destination.toLowerCase();
      let coverImg = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60';
      if (destNorm.includes('tokyo') || destNorm.includes('japan')) coverImg = 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=500&auto=format&fit=crop&q=60';
      else if (destNorm.includes('paris') || destNorm.includes('france')) coverImg = 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=500&auto=format&fit=crop&q=60';
      else if (destNorm.includes('rome') || destNorm.includes('italy')) coverImg = 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=500&auto=format&fit=crop&q=60';
      else if (destNorm.includes('bali') || destNorm.includes('indonesia')) coverImg = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=500&auto=format&fit=crop&q=60';
      else if (destNorm.includes('new york') || destNorm.includes('york')) coverImg = 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500&auto=format&fit=crop&q=60';

      const card = document.createElement('div');
      card.className = 'trip-card glass glass-interactive';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="trip-card-image" style="background-image: url('${coverImg}')">
          <span class="trip-badge ${statusClass}">${status}</span>
        </div>
        <div class="trip-card-content">
          <h3 class="trip-card-title">${trip.destination}</h3>
          <div class="trip-card-dates">
            <i data-lucide="calendar" style="width: 13px; height: 13px;"></i>
            <span>${startFmt} - ${endFmt} (${lengthDays} Days)</span>
          </div>
          <div class="trip-card-stats">
            <span class="trip-card-stat">
              <i data-lucide="wallet" style="width: 14px; height: 14px;"></i>
              $${trip.currentSpent.toLocaleString(undefined, { maximumFractionDigits: 0 })} spent
            </span>
            <span class="trip-card-stat">
              <i data-lucide="sparkles" style="width: 14px; height: 14px;"></i>
              ${trip.interests.slice(0, 2).join(' & ')}
            </span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        this.loadTrip(trip.id);
      });

      tripsGrid.appendChild(card);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  /**
   * Load active trip into trip workspace views
   * @param {string} tripId ID of the trip
   */
  async loadTrip(tripId) {
    const trip = storage.getTrip(tripId);
    if (!trip) return;

    this.activeTrip = trip;
    this.activeItineraryDay = 1;
    this.activePackingCategory = 'clothing';

    // 1. Update text nodes in header
    const nameEl = document.getElementById('trip-detail-name');
    const datesEl = document.getElementById('trip-detail-dates');
    const budgetEl = document.getElementById('trip-detail-budget-tier');
    
    if (nameEl) nameEl.textContent = trip.destination;
    
    const startFmt = new Date(trip.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const endFmt = new Date(trip.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    if (datesEl) datesEl.textContent = `${startFmt} - ${endFmt}`;
    
    if (budgetEl) budgetEl.textContent = `${trip.budgetTier.charAt(0).toUpperCase() + trip.budgetTier.slice(1)} Budget`;

    // Customize banner bg blur based on destination
    const bannerBg = document.getElementById('trip-header-bg');
    if (bannerBg) {
      let bgUrl = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60';
      const destNorm = trip.destination.toLowerCase();
      if (destNorm.includes('tokyo') || destNorm.includes('japan')) bgUrl = 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=800&auto=format&fit=crop&q=60';
      else if (destNorm.includes('paris') || destNorm.includes('france')) bgUrl = 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=60';
      else if (destNorm.includes('rome') || destNorm.includes('italy')) bgUrl = 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=60';
      else if (destNorm.includes('bali') || destNorm.includes('indonesia')) bgUrl = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=60';
      else if (destNorm.includes('new york') || destNorm.includes('york')) bgUrl = 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop&q=60';
      
      bannerBg.style.backgroundImage = `url('${bgUrl}')`;
    }

    // 2. Trigger rendering of specific subviews
    this.renderItinerary();
    this.renderExpensesTab();
    this.renderChecklistTab();
    this.renderCollaborationTab();

    // 3. Fire Weather Async fetch
    try {
      const weatherData = await weatherManager.getForecast(trip.baseCoords);
      weatherManager.renderWeather(weatherData);
    } catch (err) {
      console.error('Weather load error:', err);
    }

    // 4. Update view selection and navigation
    this.showView('trip-detail');
  }

  /**
   * Deletes the currently opened trip
   */
  deleteCurrentTrip() {
    if (!this.activeTrip) return;
    if (confirm(`Are you sure you want to delete your trip to ${this.activeTrip.destination}?`)) {
      storage.deleteTrip(this.activeTrip.id);
      
      // Hide navigation link
      document.getElementById('nav-active-trip').style.display = 'none';
      document.getElementById('m-nav-active').style.display = 'none';
      
      this.activeTrip = null;
      this.showView('dashboard');
    }
  }

  /**
   * Switch between tab views inside Active Trip details
   */
  switchTab(tabName, element = null) {
    this.activeTab = tabName;

    // Toggle tab navigation visual highlights
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
      btn.classList.remove('active');
      // If we clicked, toggle, otherwise check text values
      if (element && btn === element) {
        btn.classList.add('active');
      } else if (!element && btn.textContent.toLowerCase().includes(tabName)) {
        btn.classList.add('active');
      }
    });

    // Toggle active tab content pane
    const panes = document.querySelectorAll('.trip-tab-content');
    panes.forEach(pane => {
      pane.classList.remove('active');
      if (pane.id === `tab-${tabName}`) {
        pane.classList.add('active');
      }
    });

    // Special layout triggers
    if (tabName === 'map') {
      // Leaflet requires container sizes to draw correctly
      mapManager.initMap('leaflet-map', this.activeTrip.baseCoords);
      const dayActivities = this.activeTrip.days[this.activeItineraryDay - 1]?.activities || [];
      mapManager.plotDayActivities(dayActivities);
      mapManager.invalidateSize();
    }
  }

  // --- ITINERARY TAB LOGIC ---
  renderItinerary() {
    if (!this.activeTrip) return;

    const daySidebar = document.getElementById('itinerary-day-selector');
    const timeline = document.getElementById('itinerary-timeline-container');
    if (!daySidebar || !timeline) return;

    // Render sidebar daily buttons
    daySidebar.innerHTML = '';
    this.activeTrip.days.forEach(day => {
      const btn = document.createElement('button');
      btn.className = `day-selector-btn ${day.dayNumber === this.activeItineraryDay ? 'active' : ''}`;
      btn.innerHTML = `
        <div class="day-selector-num">Day ${day.dayNumber}</div>
        <div class="day-selector-theme">${day.theme}</div>
      `;

      btn.addEventListener('click', () => {
        this.activeItineraryDay = day.dayNumber;
        this.renderItinerary();
        // If map is active, update map markers
        if (this.activeTab === 'map') {
          const acts = this.activeTrip.days[this.activeItineraryDay - 1]?.activities || [];
          mapManager.plotDayActivities(acts);
        }
      });

      daySidebar.appendChild(btn);
    });

    // Render timeline for active day
    timeline.innerHTML = '';
    const activeDayData = this.activeTrip.days[this.activeItineraryDay - 1];
    
    if (activeDayData) {
      activeDayData.activities.forEach(act => {
        const card = document.createElement('div');
        card.className = 'timeline-card glass';
        card.innerHTML = `
          <div class="timeline-time-badge">${act.time}</div>
          <div class="timeline-title-row">
            <h4 class="timeline-title">${act.title}</h4>
            <span class="timeline-cost">${act.cost > 0 ? '$' + act.cost : 'Free'}</span>
          </div>
          <p class="timeline-description">${act.desc}</p>
          <div class="timeline-actions">
            <button class="timeline-action-btn view-map-action">
              <i data-lucide="map-pin" style="width:12px; height:12px;"></i> View on Map
            </button>
          </div>
        `;

        // Action: Quick jump to map
        card.querySelector('.view-map-action').addEventListener('click', () => {
          this.switchTab('map');
          // Wait slightly for map initialization
          setTimeout(() => {
            mapManager.plotDayActivities([act]);
          }, 200);
        });

        timeline.appendChild(card);
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  // --- BUDGET & EXPENSES TAB LOGIC ---
  renderExpensesTab() {
    expenseManager.renderExpenses(this.activeTrip, (expId) => {
      this.deleteExpense(expId);
    });
  }

  addExpense(event) {
    event.preventDefault();
    if (!this.activeTrip) return;

    const titleInput = document.getElementById('exp-title');
    const amountInput = document.getElementById('exp-amount');
    const categorySelect = document.getElementById('exp-category');

    const newExpense = {
      id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      title: titleInput.value.trim(),
      amount: parseFloat(amountInput.value) || 0,
      category: categorySelect.value,
      date: new Date().toISOString().split('T')[0]
    };

    this.activeTrip.expenses.push(newExpense);
    storage.saveTrip(this.activeTrip);
    
    // Reset Form
    titleInput.value = '';
    amountInput.value = '';
    
    // Re-render
    this.renderExpensesTab();
    this.renderDashboard();
  }

  deleteExpense(expId) {
    if (!this.activeTrip) return;

    this.activeTrip.expenses = this.activeTrip.expenses.filter(e => e.id !== expId);
    storage.saveTrip(this.activeTrip);
    
    this.renderExpensesTab();
    this.renderDashboard();
  }

  // --- PACKING CHECKLIST TAB LOGIC ---
  renderChecklistTab() {
    checklistManager.renderChecklist(
      this.activeTrip, 
      this.activePackingCategory,
      (cat, id) => this.toggleChecklistItem(cat, id),
      (cat, id) => this.deleteChecklistItem(cat, id),
      (catKey) => {
        this.activePackingCategory = catKey;
        this.renderChecklistTab();
      }
    );
  }

  toggleChecklistItem(category, itemId) {
    const list = this.activeTrip.checklist[category] || [];
    const item = list.find(i => i.id === itemId);
    if (item) {
      item.checked = !item.checked;
      storage.saveTrip(this.activeTrip);
      this.renderChecklistTab();
      this.renderDashboard();
    }
  }

  deleteChecklistItem(category, itemId) {
    const list = this.activeTrip.checklist[category] || [];
    this.activeTrip.checklist[category] = list.filter(i => i.id !== itemId);
    
    storage.saveTrip(this.activeTrip);
    this.renderChecklistTab();
    this.renderDashboard();
  }

  addChecklistItem(event) {
    event.preventDefault();
    if (!this.activeTrip) return;

    const input = document.getElementById('checklist-new-item');
    const nameText = input.value.trim();
    if (!nameText) return;

    const newItem = {
      id: `pack_${Date.now()}`,
      name: nameText,
      checked: false
    };

    if (!this.activeTrip.checklist[this.activePackingCategory]) {
      this.activeTrip.checklist[this.activePackingCategory] = [];
    }

    this.activeTrip.checklist[this.activePackingCategory].push(newItem);
    storage.saveTrip(this.activeTrip);
    
    input.value = '';
    this.renderChecklistTab();
    this.renderDashboard();
  }

  // --- COLLABORATION TAB LOGIC ---
  renderCollaborationTab() {
    collaborationManager.renderCollaborators();
    collaborationManager.initChat(this.activeTrip);
    
    // Update collaborators count badge in header
    const collCountEl = document.getElementById('trip-detail-collaborators-count');
    if (collCountEl) {
      collCountEl.textContent = '3 Collaborators';
    }
  }

  sendChatMessage(event) {
    event.preventDefault();
    const input = document.getElementById('collab-msg-input');
    const text = input.value.trim();
    if (!text || !this.activeTrip) return;

    collaborationManager.handleUserMessage(this.activeTrip, text, (updatedTrip) => {
      storage.saveTrip(updatedTrip);
      collaborationManager.renderChatLog(updatedTrip.chatLog);
    });

    input.value = '';
  }

  // --- SHARING MODAL ---
  shareTrip() {
    if (!this.activeTrip) return;
    const url = collaborationManager.generateShareUrl(this.activeTrip);
    
    const input = document.getElementById('share-link-input');
    if (input) input.value = url;

    document.getElementById('share-modal').classList.add('active');
  }

  closeShareModal() {
    document.getElementById('share-modal').classList.remove('active');
  }

  copyShareLink() {
    const input = document.getElementById('share-link-input');
    if (!input) return;

    input.select();
    input.setSelectionRange(0, 99999); // For mobile devices

    navigator.clipboard.writeText(input.value)
      .then(() => {
        alert('Copied shareable link to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy to clipboard:', err);
      });
  }

  // --- WIZARD SYSTEM LOGIC ---
  openWizard() {
    this.wizardStep = 1;
    
    // Reset inputs
    document.getElementById('wiz-dest').value = '';
    
    // Reset selected tags
    document.querySelectorAll('.interest-tag').forEach(tag => tag.classList.remove('selected'));
    this.wizardData.interests = [];
    
    // Reset Budget cards
    document.querySelectorAll('[data-budget]').forEach(card => card.classList.remove('selected'));
    const modCard = document.querySelector('[data-budget="moderate"]');
    if (modCard) modCard.classList.add('selected');
    this.wizardData.budgetTier = 'moderate';

    // Show modal container
    const modal = document.getElementById('wizard-modal');
    modal.classList.add('active');
    
    this.renderWizardStep();
  }

  closeWizard() {
    document.getElementById('wizard-modal').classList.remove('active');
  }

  renderWizardStep() {
    // Show correct step container
    const steps = ['step-destination', 'step-preferences', 'step-generating'];
    steps.forEach((stepId, idx) => {
      const stepEl = document.getElementById(stepId);
      if (stepEl) {
        if (idx + 1 === this.wizardStep) {
          stepEl.classList.add('active');
        } else {
          stepEl.classList.remove('active');
        }
      }

      // Sync indicator bars
      const indicator = document.getElementById(`indicator-step-${idx + 1}`);
      if (indicator) {
        if (idx + 1 <= this.wizardStep) {
          indicator.classList.add('completed');
        } else {
          indicator.classList.remove('completed');
        }
      }
    });

    // Control buttons inside footer
    const prevBtn = document.getElementById('wiz-prev-btn');
    const nextBtn = document.getElementById('wiz-next-btn');
    const footer = document.getElementById('wizard-footer-panel');

    if (this.wizardStep === 1) {
      prevBtn.style.visibility = 'hidden';
      nextBtn.innerHTML = 'Next <i data-lucide="arrow-right"></i>';
      footer.style.display = 'flex';
    } else if (this.wizardStep === 2) {
      prevBtn.style.visibility = 'visible';
      nextBtn.innerHTML = '<i data-lucide="sparkles"></i> Generate Roadmaps';
      footer.style.display = 'flex';
    } else {
      // Step 3: Loading generation (hide footer buttons)
      footer.style.display = 'none';
    }

    if (window.lucide) window.lucide.createIcons();
  }

  nextStep() {
    if (this.wizardStep === 1) {
      // Validate Destination
      const dest = document.getElementById('wiz-dest').value.trim();
      if (!dest) {
        alert('Please specify a destination country or city.');
        return;
      }

      // Validate Dates
      const startVal = document.getElementById('wiz-start').value;
      const endVal = document.getElementById('wiz-end').value;

      if (!startVal || !endVal) {
        alert('Please choose travel dates.');
        return;
      }

      if (new Date(startVal) > new Date(endVal)) {
        alert('Start date cannot fall after the end date.');
        return;
      }

      this.wizardData.destination = dest;
      this.wizardData.startDate = startVal;
      this.wizardData.endDate = endVal;

      this.wizardStep = 2;
      this.renderWizardStep();
    } else if (this.wizardStep === 2) {
      // Validate Interests
      if (this.wizardData.interests.length === 0) {
        alert('Please select at least one core interest tag.');
        return;
      }

      this.wizardStep = 3;
      this.renderWizardStep();
      this.triggerAIGeneration();
    }
  }

  prevStep() {
    if (this.wizardStep > 1) {
      this.wizardStep--;
      this.renderWizardStep();
    }
  }

  selectBudget(tier, element) {
    document.querySelectorAll('[data-budget]').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    this.wizardData.budgetTier = tier;
  }

  toggleInterest(interest, element) {
    const list = this.wizardData.interests;
    const idx = list.indexOf(interest);
    if (idx > -1) {
      list.splice(idx, 1);
      element.classList.remove('selected');
    } else {
      list.push(interest);
      element.classList.add('selected');
    }
  }

  triggerAIGeneration() {
    const terminal = document.getElementById('ai-log-terminal');
    if (!terminal) return;

    terminal.innerHTML = '';

    // Run AI process logger
    ai.simulateGeneration(
      (logLine) => {
        const line = document.createElement('div');
        line.className = 'ai-log-line';
        line.textContent = logLine;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
      },
      () => {
        // AI compilation complete. Output trip.
        const newTrip = ai.generateItinerary(
          this.wizardData.destination,
          this.wizardData.startDate,
          this.wizardData.endDate,
          this.wizardData.budgetTier,
          this.wizardData.interests
        );

        // Store and close
        storage.saveTrip(newTrip);
        this.closeWizard();
        
        // Load into Detail panel
        this.loadTrip(newTrip.id);
      }
    );
  }
}

// Start application
window.app = new VagabondApp();
window.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
