document.addEventListener('DOMContentLoaded', () => {
  protectPage();
  bindLogout();
  const expenses = getExpenses();

  // Utility function to calculate category totals
  function calculateCategoryTotals(expenseList) {
    const categoryTotals = {};
    expenseList.forEach(exp => {
      if (!categoryTotals[exp.category]) {
        categoryTotals[exp.category] = 0;
      }
      categoryTotals[exp.category] += parseFloat(exp.amount);
    });
    return categoryTotals;
  }

  // Utility function to render category summary
  function renderCategorySummary(categoryTotals, totalAmount, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .forEach(([category, amount]) => {
        const percentage = ((amount / totalAmount) * 100).toFixed(1);
        const div = document.createElement('div');
        div.className = 'category-item';
        div.innerHTML = `
          <div class="category-name">${category}</div>
          <div class="category-amount">$${amount.toFixed(2)}</div>
          <div class="category-percentage">${percentage}% of total</div>
        `;
        container.appendChild(div);
      });
  }

  // Utility function to create category pie chart
  function createCategoryPieChart(categoryTotals, chartId) {
    const ctx = document.getElementById(chartId).getContext('2d');
    const data = Object.entries(categoryTotals);
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
      '#9966FF', '#FF9F40', '#45B7AF', '#FF6B6B'
    ];

    return new Chart(ctx, {
      type: 'pie',
      data: {
        labels: data.map(([category]) => category),
        datasets: [{
          data: data.map(([, amount]) => amount),
          backgroundColor: colors.slice(0, data.length),
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'right',
          },
          title: {
            display: true,
            text: 'Spending by Category'
          }
        }
      }
    });
  }
  
  // Initialize category filter
  const categoryFilter = document.getElementById('category-filter');
  const categories = ['Food', 'Home', 'Work', 'Shop', 'Transport', 'Other'];
  categoryFilter.innerHTML = '<option value="">Select a category</option>';
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  // Category report functionality
  categoryFilter.addEventListener('change', () => {
    const selectedCategory = categoryFilter.value;
    const categoryTable = document.getElementById('category-table');
    const categorySummary = document.getElementById('category-summary');
    const categoryChart = document.getElementById('category-chart');

    if (!selectedCategory) {
      categoryTable.innerHTML = '<tr><td colspan="4" class="empty-message">Please select a category to view expenses</td></tr>';
      categorySummary.innerHTML = '';
      if (window.categoryChartInstance) {
        window.categoryChartInstance.destroy();
      }
      return;
    }

    const categoryExpenses = expenses.filter(exp => exp.category === selectedCategory);

    if (categoryExpenses.length === 0) {
      categoryTable.innerHTML = '<tr><td colspan="4" class="empty-message">No expenses found in this category</td></tr>';
      categorySummary.innerHTML = '';
      if (window.categoryChartInstance) {
        window.categoryChartInstance.destroy();
      }
      return;
    }

    // Calculate summary
    const totalAmount = categoryExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    const subcategories = {};
    categoryExpenses.forEach(exp => {
      if (!subcategories[exp.subcategory]) {
        subcategories[exp.subcategory] = 0;
      }
      subcategories[exp.subcategory] += parseFloat(exp.amount);
    });

    // Update summary section
    categorySummary.innerHTML = `
      <div class="category-total">$${totalAmount.toFixed(2)}</div>
      <div class="category-subtitle">Total expenses in ${selectedCategory}</div>
    `;

    // Update table
    categoryTable.innerHTML = `
      <tr>
        <th>Date</th>
        <th>Subcategory</th>
        <th>Description</th>
        <th style="text-align:right">Amount</th>
      </tr>
      ${categoryExpenses
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map(exp => `
          <tr>
            <td>${new Date(exp.date).toLocaleDateString()}</td>
            <td>${exp.subcategory}</td>
            <td>${exp.description}</td>
            <td class="amount" style="text-align:right">$${parseFloat(exp.amount).toFixed(2)}</td>
          </tr>
        `).join('')}
    `;

    // Update chart
    if (window.categoryChartInstance) {
      window.categoryChartInstance.destroy();
    }

    const chartData = Object.entries(subcategories).map(([label, value]) => ({
      label,
      value
    }));

    window.categoryChartInstance = new Chart(categoryChart.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: chartData.map(d => d.label),
        datasets: [{
          data: chartData.map(d => d.value),
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF',
            '#FF9F40'
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  });
  // Weekly data
  const weeklyTotals = Array(7).fill(0);
  const monthlyTotals = Array(12).fill(0);
  
  // Calculate totals and categorize expenses
  const weeklyExpenses = Array(7).fill().map(() => []);
  const monthlyExpenses = Array(12).fill().map(() => []);
  
  expenses.forEach((exp) => {
    const d = new Date(exp.date);
    weeklyTotals[d.getDay()] += parseFloat(exp.amount);
    monthlyTotals[d.getMonth()] += parseFloat(exp.amount);
    
    weeklyExpenses[d.getDay()].push(exp);
    monthlyExpenses[d.getMonth()].push(exp);
  });

  // Process weekly category data
  const weeklyCategoryTotals = calculateCategoryTotals(expenses);
  const weeklyTotal = Object.values(weeklyCategoryTotals).reduce((a, b) => a + b, 0);
  renderCategorySummary(weeklyCategoryTotals, weeklyTotal, 'weekly-category-summary');
  createCategoryPieChart(weeklyCategoryTotals, 'weekly-category-chart');

  // Process monthly category data
  const monthlyCategoryTotals = calculateCategoryTotals(expenses);
  const monthlyTotal = Object.values(monthlyCategoryTotals).reduce((a, b) => a + b, 0);
  renderCategorySummary(monthlyCategoryTotals, monthlyTotal, 'monthly-category-summary');
  createCategoryPieChart(monthlyCategoryTotals, 'monthly-category-chart');
  const weekLabels = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // Populate tables
  const weeklyTable = document.getElementById('weekly-table');
  const monthlyTable = document.getElementById('monthly-table');
  weeklyTable.innerHTML = '<tr><th>Day</th><th>Total ($)</th></tr>' +
    weekLabels.map((label, i) => `<tr><td>${label}</td><td>${weeklyTotals[i].toFixed(2)}</td></tr>`).join('');
  monthlyTable.innerHTML = '<tr><th>Month</th><th>Total ($)</th></tr>' +
    monthLabels.map((label, i) => `<tr><td>${label}</td><td>${monthlyTotals[i].toFixed(2)}</td></tr>`).join('');
  // Charts
  const weeklyCtx = document.getElementById('weekly-chart').getContext('2d');
  new Chart(weeklyCtx, {
    type: 'line',
    data: {
      labels: weekLabels,
      datasets: [{
        label: 'Weekly Total',
        data: weeklyTotals,
        borderColor: '#5b86e5',
        backgroundColor: 'rgba(91,134,229,0.2)',
        tension: 0.3,
      }],
    },
    options: { scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } },
  });
  const monthlyCtx = document.getElementById('monthly-chart').getContext('2d');
  new Chart(monthlyCtx, {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [{
        label: 'Monthly Total',
        data: monthlyTotals,
        backgroundColor: '#ff6384',
      }],
    },
    options: { scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } },
  });
  // Download CSV
  document.getElementById('download-report').addEventListener('click', () => {
    const selectedCategory = document.getElementById('category-filter').value;
    let csv = 'Report Type,Period,Total\n';
    
    // Weekly data
    weekLabels.forEach((label, i) => {
      csv += `Weekly,${label},${weeklyTotals[i].toFixed(2)}\n`;
    });
    
    // Monthly data
    monthLabels.forEach((label, i) => {
      csv += `Monthly,${label},${monthlyTotals[i].toFixed(2)}\n`;
    });
    
    // Category data if selected
    if (selectedCategory) {
      const categoryExpenses = expenses.filter(exp => exp.category === selectedCategory);
      csv += '\nCategory Report\n';
      csv += 'Date,Subcategory,Description,Amount\n';
      categoryExpenses.forEach(exp => {
        csv += `${exp.date},${exp.subcategory},"${exp.description}",${exp.amount}\n`;
      });
    }
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'expenso_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
});