document.addEventListener('DOMContentLoaded', () => {
  protectPage();
  bindLogout();

  const categorySelect = document.getElementById('expense-category');
  const subcategoryContainer = document.getElementById('subcategory-container');
  const subcategorySelect = document.getElementById('subcategory');
  const customSubcategoryInput = document.getElementById('custom-subcategory');

  // Add placeholder option
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select category';
  placeholder.disabled = true;
  placeholder.selected = true;
  categorySelect.appendChild(placeholder);

  getExpenseCategories().forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });

  // 🔧 Corrected event listener for subcategory population
  categorySelect.addEventListener("change", function() {
    const selectedCategory = this.value;
    
    if (selectedCategory === 'Other') {
      // Show text input, hide dropdown
      subcategorySelect.style.display = 'none';
      customSubcategoryInput.style.display = 'block';
      customSubcategoryInput.required = true;
      subcategorySelect.required = false;
    } else {
      // Show dropdown, hide text input
      subcategorySelect.style.display = 'block';
      customSubcategoryInput.style.display = 'none';
      subcategorySelect.required = true;
      customSubcategoryInput.required = false;

      // Populate subcategories
      subcategorySelect.innerHTML = '<option value="">Select subcategory</option>';
      if (subcategoryMap[selectedCategory]) {
        subcategoryMap[selectedCategory].forEach(sub => {
          const option = document.createElement("option");
          option.value = sub;
          option.textContent = sub;
          subcategorySelect.appendChild(option);
        });
      }
    }
  });

  // Set default date to today
  document.getElementById('expense-date').value = new Date().toISOString().substr(0, 10);

  const addForm = document.getElementById('add-form');
  const msgElem = document.getElementById('add-msg');

  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    msgElem.textContent = '';
    // Ensure custom subcategory input appears when 'Other' is selected
    subcategorySelect.addEventListener('change', function () {
      document.getElementById('custom-subcategory-container').style.display = this.value === 'Other' ? 'block' : 'none';
    });
    const name = document.getElementById('expense-name').value.trim();
    const amountStr = document.getElementById('expense-amount').value;
    const category = categorySelect.value;
    const subcategory = category === 'Other' ? 
                       customSubcategoryInput.value.trim() : 
                       subcategorySelect.value;
    const date = document.getElementById('expense-date').value;

    if (!name || !amountStr || !category || !subcategory || !date) {
      msgElem.textContent = 'Please complete all fields.';
      return;
    }

    if (category === 'Other' && !customCategory) {
      msgElem.textContent = 'Please enter a custom category.';
      return;
    }
    if (subcategory === 'Other' && !customSubcategory) {
      msgElem.textContent = 'Please enter a custom subcategory.';
      return;
    }

    if (category === 'Other') category = customCategory;
    if (subcategory === 'Other') subcategory = customSubcategory;

    const amount = parseFloat(amountStr);
    const expenses = getExpenses();

    const newExpense = {
      id: Date.now(),
      name,
      amount: amount.toFixed(2),
      category,
      subcategory,
      date
    };

    const updatedExpenses = [...expenses, newExpense];

    const budget = parseFloat(getBudget() || 0);
    const totalAfter = updatedExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    if (budget && totalAfter > budget) {
      alert('Warning: adding this expense exceeds your budget!');
    }

    saveExpenses(updatedExpenses);
    msgElem.textContent = 'Expense added successfully.';

    addForm.reset();
    document.getElementById('expense-category').value = '';
    document.getElementById('expense-date').value = new Date().toISOString().substr(0, 10);
  });
});
