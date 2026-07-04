// Collaboration and URL Sharing Module

// Simulated collaborators
const COLLABORATORS = [
  { name: 'Guest Explorer', role: 'You (Organizer)', online: true, avatar: 'U' },
  { name: 'Alex Miller', role: 'Co-traveler', online: true, avatar: 'A' },
  { name: 'Sophia Chen', role: 'Co-traveler', online: true, avatar: 'S' }
];

// Predefined simulated messages based on destination
const DEFAULT_CHAT = (destination) => [
  { sender: 'Alex Miller', text: `Hey team! Super excited to explore ${destination} together! ✈️`, time: '10:04 AM' },
  { sender: 'Sophia Chen', text: `Me too! I've just logged our flights and accommodations in the Expenses tab. Check it out!`, time: '10:06 AM' },
  { sender: 'Alex Miller', text: 'Should we look for a hiking trail? I selected Adventure in the preferences!', time: '10:08 AM' }
];

// Contextual simulated responses based on keywords
const REPLIES = [
  { keywords: ['food', 'lunch', 'dinner', 'eat', 'ramen', 'restaurant'], text: "Good idea, I'm starving! Let's make sure we pin some top-rated restaurants on the map." },
  { keywords: ['hotel', 'stay', 'airbnb', 'accommodation'], text: "The stay looks awesome. Budget allocation for housing is perfectly calculated!" },
  { keywords: ['weather', 'rain', 'temperature', 'forecast', 'cold', 'hot'], text: "Glad you checked! I'm updating my packing list according to the advice banner." },
  { keywords: ['budget', 'money', 'expensive', 'cost', 'spend'], text: "Let's try to keep it under control! We can log all smaller snack/metro purchases on the go." },
  { keywords: ['hello', 'hi', 'hey'], text: "Hey! Let's build the ultimate roadmap! 🌟" }
];

const FALLBACK_REPLIES = [
  "That sounds like a solid plan. Let's add it to the schedule!",
  "Nice! I will update my packing list.",
  "Agreed. Let's pin it on the map so we can estimate travel times.",
  "Awesome! Let me look up some cheap ticket entry slots online."
];

export const collaborationManager = {
  /**
   * Generates a view/share link by encoding the trip object into Base64 in URL hash
   * @param {Object} trip The trip object
   * @returns {string} The complete shareable URL
   */
  generateShareUrl(trip) {
    if (!trip) return window.location.href;
    try {
      // UTF-8 friendly base64 encoding
      const jsonStr = JSON.stringify(trip);
      const utf8B64 = btoa(unescape(encodeURIComponent(jsonStr)));
      
      // Construct URL with hash
      const url = new URL(window.location.href);
      url.hash = `share=${utf8B64}`;
      return url.toString();
    } catch (e) {
      console.error('Failed to generate share URL:', e);
      return window.location.href;
    }
  },

  /**
   * Attempts to parse and restore trip object from the URL hash
   * @returns {Object|null} Restored trip object or null if invalid/not present
   */
  parseSharedUrl() {
    const hash = window.location.hash;
    if (!hash.startsWith('#share=')) return null;

    try {
      const b64Data = hash.substring(7); // remove '#share='
      const jsonStr = decodeURIComponent(escape(atob(b64Data)));
      const trip = JSON.parse(jsonStr);
      
      // Clean up hash after parsing to clean URL (optional, but good practice)
      // window.history.replaceState(null, null, ' ');
      
      return trip;
    } catch (e) {
      console.error('Failed to parse shared trip from URL:', e);
      return null;
    }
  },

  /**
   * Renders the collaborators sidebar list
   */
  renderCollaborators() {
    const list = document.getElementById('collab-members-list');
    if (!list) return;

    list.innerHTML = '';
    COLLABORATORS.forEach(c => {
      const item = document.createElement('div');
      item.className = 'collab-member-item glass-interactive';
      item.style.background = 'rgba(255, 255, 255, 0.02)';
      item.innerHTML = `
        <div class="avatar" style="width:36px; height:36px; font-size: 0.85rem;">${c.avatar}</div>
        <div style="flex: 1;">
          <div style="font-size: 0.85rem; font-weight: 600;">${c.name}</div>
          <div style="font-size: 0.7rem; color: var(--text-muted);">${c.role}</div>
        </div>
        <div class="collab-status-dot ${c.online ? '' : 'offline'}"></div>
      `;
      list.appendChild(item);
    });
  },

  /**
   * Initializes simulated chat messages
   * @param {Object} trip Active trip
   */
  initChat(trip) {
    const box = document.getElementById('collab-messages-box');
    if (!box) return;

    box.innerHTML = '';
    
    // Check if trip already has messages, else generate default ones
    if (!trip.chatLog || trip.chatLog.length === 0) {
      trip.chatLog = DEFAULT_CHAT(trip.destination);
    }

    this.renderChatLog(trip.chatLog);
  },

  /**
   * Render messages array in DOM box
   * @param {Array} chatLog Chat messages array
   */
  renderChatLog(chatLog) {
    const box = document.getElementById('collab-messages-box');
    if (!box) return;

    box.innerHTML = '';
    
    chatLog.forEach(msg => {
      const isSelf = msg.sender === 'Guest Explorer';
      
      const bubble = document.createElement('div');
      bubble.className = `collab-msg ${isSelf ? 'self' : ''}`;
      bubble.innerHTML = `
        <div class="collab-msg-bubble">${msg.text}</div>
        <div class="collab-msg-meta">
          <span>${msg.sender}</span> • <span>${msg.time}</span>
        </div>
      `;
      box.appendChild(bubble);
    });

    // Auto-scroll chat box to bottom
    box.scrollTop = box.scrollHeight;
  },

  /**
   * Handle user sending message and trigger simulated co-traveler reply
   * @param {Object} trip Active trip object
   * @param {string} text Message typed by user
   * @param {Function} onNewMessage Callback that saves the trip updates and re-renders
   */
  handleUserMessage(trip, text, onNewMessage) {
    if (!trip || !text.trim()) return;

    const timeStr = new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    
    // Add user message
    trip.chatLog.push({
      sender: 'Guest Explorer',
      text: text,
      time: timeStr
    });
    
    onNewMessage(trip);

    // Simulate co-traveler typing indicator (delayed response)
    setTimeout(() => {
      const replySender = Math.random() > 0.5 ? 'Alex Miller' : 'Sophia Chen';
      let replyText = '';

      // Check for keywords in user text
      const lowerText = text.toLowerCase();
      const matched = REPLIES.find(r => r.keywords.some(k => lowerText.includes(k)));

      if (matched) {
        replyText = matched.text;
      } else {
        // Grab a random generic response
        replyText = FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
      }

      trip.chatLog.push({
        sender: replySender,
        text: replyText,
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      });

      onNewMessage(trip);
    }, 1200);
  }
};
