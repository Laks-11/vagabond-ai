// Packing Checklist Module

const CATEGORIES = {
  clothing: { label: 'Clothing & Gear', icon: 'shirt' },
  electronics: { label: 'Electronics', icon: 'laptop' },
  toiletries: { label: 'Toiletries & Health', icon: 'sparkles' },
  documents: { label: 'Documents & Money', icon: 'file-text' }
};

export const checklistManager = {
  /**
   * Render categories sidebar list and the active category items
   * @param {Object} trip The active trip object
   * @param {string} activeCategory Key of current selected category ('clothing'|'electronics'|etc)
   * @param {Function} onToggleItem Callback when checkbox toggled (itemId)
   * @param {Function} onDeleteItem Callback when item deleted (itemId)
   * @param {Function} onCategorySwitch Callback when user clicks category sidebar
   */
  renderChecklist(trip, activeCategory, onToggleItem, onDeleteItem, onCategorySwitch) {
    if (!trip || !trip.checklist) return;

    // 1. Render category sidebar
    const sidebar = document.getElementById('checklist-category-sidebar');
    if (sidebar) {
      sidebar.innerHTML = '';

      Object.entries(CATEGORIES).forEach(([key, meta]) => {
        const items = trip.checklist[key] || [];
        const total = items.length;
        const checkedCount = items.filter(item => item.checked).length;

        const btn = document.createElement('button');
        btn.className = `checklist-category-btn ${key === activeCategory ? 'active' : ''}`;
        btn.innerHTML = `
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="${meta.icon}" style="width: 16px; height: 16px;"></i>
            <span class="checklist-category-label">${meta.label}</span>
          </div>
          <span class="checklist-category-count">${checkedCount}/${total}</span>
        `;

        btn.addEventListener('click', () => {
          onCategorySwitch(key);
        });

        sidebar.appendChild(btn);
      });
    }

    // 2. Render active category items list
    const activeMeta = CATEGORIES[activeCategory];
    const items = trip.checklist[activeCategory] || [];
    const total = items.length;
    const checkedCount = items.filter(item => item.checked).length;

    // Update active category title & progress
    const titleEl = document.getElementById('checklist-active-category-title');
    const progressEl = document.getElementById('checklist-progress-text');
    
    if (titleEl) titleEl.textContent = activeMeta.label;
    if (progressEl) progressEl.textContent = `${checkedCount} of ${total} items packed`;

    // Render items list
    const listContainer = document.getElementById('checklist-items-list');
    if (listContainer) {
      listContainer.innerHTML = '';

      if (items.length === 0) {
        listContainer.innerHTML = `
          <div style="text-align: center; color: var(--text-muted); padding: 3rem 1rem; font-size: 0.9rem;">
            No items in this category. Click above to add some!
          </div>
        `;
        return;
      }

      items.forEach(item => {
        const row = document.createElement('div');
        row.className = `checklist-item ${item.checked ? 'checked' : ''}`;
        row.innerHTML = `
          <div class="checklist-item-left">
            <div class="checklist-checkbox">
              ${item.checked ? '<i data-lucide="check" style="width: 12px; height: 12px;"></i>' : ''}
            </div>
            <span class="checklist-text">${item.name}</span>
          </div>
          <button class="checklist-delete-btn" title="Delete item" data-id="${item.id}">
            <i data-lucide="x" style="width: 14px; height: 14px;"></i>
          </button>
        `;

        // Handle item toggle click
        row.addEventListener('click', (e) => {
          // If clicked the delete button, don't toggle
          if (e.target.closest('.checklist-delete-btn')) return;
          onToggleItem(activeCategory, item.id);
        });

        // Handle delete button click
        const delBtn = row.querySelector('.checklist-delete-btn');
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onDeleteItem(activeCategory, item.id);
        });

        listContainer.appendChild(row);
      });
    }

    // Re-trigger Lucide icon replacement
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }
};
