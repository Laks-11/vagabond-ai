// Expenses and Budget Module with SVG Donut Chart Renderer

const CATEGORY_META = {
  stay: { label: 'Accommodation', color: '#8b5cf6' },
  food: { label: 'Food & Dining', color: '#f59e0b' },
  transport: { label: 'Transport', color: '#06b6d4' },
  activities: { label: 'Activities', color: '#6366f1' },
  shopping: { label: 'Shopping', color: '#ec4899' },
  other: { label: 'Miscellaneous', color: '#9ca3af' }
};

export const expenseManager = {
  /**
   * Render the expenses UI, including the list, total budget bar, and SVG donut chart
   * @param {Object} trip Active trip object
   * @param {Function} onDeleteExpense Callback triggered when deleting an expense
   */
  renderExpenses(trip, onDeleteExpense) {
    if (!trip) return;

    const expenses = trip.expenses || [];
    const budgetTotal = parseFloat(trip.budgetTotal) || 0;
    
    // 1. Calculate category sums
    const totals = { stay: 0, food: 0, transport: 0, activities: 0, shopping: 0, other: 0 };
    let spentSum = 0;

    expenses.forEach(exp => {
      const amt = parseFloat(exp.amount) || 0;
      spentSum += amt;
      if (totals[exp.category] !== undefined) {
        totals[exp.category] += amt;
      } else {
        totals.other += amt;
      }
    });

    // Save current spent to trip
    trip.currentSpent = spentSum;

    // 2. Update numbers in DOM
    const spentEl = document.getElementById('expense-spent-value');
    const budgetEl = document.getElementById('expense-budget-value');
    if (spentEl) spentEl.textContent = `$${spentSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (budgetEl) budgetEl.textContent = `$${budgetTotal.toLocaleString()}`;

    // 3. Update Progress Bar
    const budgetBar = document.getElementById('expense-budget-bar');
    if (budgetBar) {
      const percentage = Math.min(100, (spentSum / budgetTotal) * 100);
      budgetBar.style.width = `${percentage}%`;
      if (spentSum > budgetTotal) {
        budgetBar.classList.add('exceeded');
      } else {
        budgetBar.classList.remove('exceeded');
      }
    }

    // 4. Render SVG Donut Chart
    this.renderDonutChart(totals, spentSum);

    // 5. Render Legend
    this.renderLegend(totals, spentSum);

    // 6. Render Transaction List
    this.renderTransactionList(expenses, onDeleteExpense);
  },

  /**
   * Generates dynamic SVG paths for donut slices
   * Uses radius 15.915494 to ensure 2*pi*r = 100% circumference
   */
  renderDonutChart(totals, spentSum) {
    const svg = document.getElementById('expense-svg-chart');
    if (!svg) return;

    // Clear previous children
    svg.innerHTML = '';

    // If no expenses, render a grey placeholder circle
    if (spentSum === 0) {
      svg.innerHTML = `<circle class="donut-segment" cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="rgba(255,255,255,0.06)" stroke-width="4"></circle>`;
      return;
    }

    let accumulatedPercentage = 0;

    Object.entries(totals).forEach(([category, amount]) => {
      if (amount <= 0) return;

      const percentage = (amount / spentSum) * 100;
      const meta = CATEGORY_META[category];

      // Create segment circle
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('class', 'donut-segment');
      circle.setAttribute('cx', '21');
      circle.setAttribute('cy', '21');
      circle.setAttribute('r', '15.91549430918954');
      circle.setAttribute('fill', 'transparent');
      circle.setAttribute('stroke', meta.color);
      
      // stroke-dasharray="[draw-length] [gap-length]"
      circle.setAttribute('stroke-dasharray', `${percentage} ${100 - percentage}`);
      
      // stroke-dashoffset = 100 - accumulated + startOffset(usually 25 to align top)
      // Since SVG rotates -90deg in CSS, offset aligns to the top of the circle
      const offset = 100 - accumulatedPercentage;
      circle.setAttribute('stroke-dashoffset', `${offset}`);

      // Accessibility / tooltips
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${meta.label}: $${amount.toFixed(2)} (${percentage.toFixed(1)}%)`;
      circle.appendChild(title);

      svg.appendChild(circle);
      accumulatedPercentage += percentage;
    });
  },

  /**
   * Render legend list in DOM
   */
  renderLegend(totals, spentSum) {
    const legend = document.getElementById('expense-chart-legend');
    if (!legend) return;

    legend.innerHTML = '';

    Object.entries(totals).forEach(([category, amount]) => {
      const percentage = spentSum > 0 ? (amount / spentSum) * 100 : 0;
      const meta = CATEGORY_META[category];

      if (amount > 0 || spentSum === 0) {
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `
          <span class="legend-color" style="background: ${meta.color}"></span>
          <span style="flex: 1;">${meta.label}</span>
          <strong style="color: var(--text-primary); font-size: 0.8rem;">
            $${amount.toFixed(0)} (${percentage.toFixed(0)}%)
          </strong>
        `;
        legend.appendChild(item);
      }
    });
  },

  /**
   * Render Transaction list table/rows
   */
  renderTransactionList(expenses, onDeleteExpense) {
    const listContainer = document.getElementById('expense-list-items');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    if (expenses.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 2rem 1rem; font-size: 0.85rem;">
          No logged expenses yet. Use the form above to add one.
        </div>
      `;
      return;
    }

    // Sort: newest first
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedExpenses.forEach(exp => {
      const meta = CATEGORY_META[exp.category] || CATEGORY_META.other;
      
      const row = document.createElement('div');
      row.className = 'expense-item';
      row.innerHTML = `
        <div class="expense-info-col">
          <span class="expense-category-dot" style="background: ${meta.color}"></span>
          <div>
            <div class="expense-title">${exp.title}</div>
            <div class="expense-date">${exp.date} • ${meta.label}</div>
          </div>
        </div>
        <div class="expense-value-col">
          <span class="expense-price">$${parseFloat(exp.amount).toFixed(2)}</span>
          <button class="expense-delete-btn" title="Delete record" data-id="${exp.id}">
            <i data-lucide="trash"></i>
          </button>
        </div>
      `;

      // Hook up delete listener
      const delBtn = row.querySelector('.expense-delete-btn');
      delBtn.addEventListener('click', () => {
        onDeleteExpense(exp.id);
      });

      listContainer.appendChild(row);
    });

    // Re-trigger Lucide icon replacement for dynamic content
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }
};
