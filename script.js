
// ==================================
// PERSONAL EXPENSE TRACKER 2.0
// ==================================

// Get HTML elements
const typeInput = document.getElementById("type");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("transactionDate");
const descriptionInput = document.getElementById("description");
const addButton = document.getElementById("addBtn");

const categoryGrid = document.getElementById("categoryGrid");
const transactionList = document.getElementById("transactionList");

const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");
const balanceDisplay = document.getElementById("balance");

const todayDate = document.getElementById("todayDate");

const reportType = document.getElementById("reportType");
const reportDate = document.getElementById("reportDate");

const reportIncome = document.getElementById("reportIncome");
const reportExpenses = document.getElementById("reportExpenses");
const reportBalance = document.getElementById("reportBalance");
const reportPeriod = document.getElementById("reportPeriod");

const historyFilter = document.getElementById("historyFilter");

// ==================================
// DATE FUNCTIONS
// ==================================

function getLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function showTodayDate() {
    const today = new Date();

    todayDate.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Set default dates
const today = getLocalDate();

dateInput.value = today;
dateInput.max = today;

reportDate.value = today;
reportDate.max = today;

showTodayDate();

// ==================================
// CATEGORY SELECTION
// ==================================

const expenseCategories = [
    { name: "Food", icon: "🍔" },
    { name: "Travel", icon: "🚌" },
    { name: "Shopping", icon: "🛍️" },
    { name: "Education", icon: "📚" },
    { name: "Bills", icon: "💡" },
    { name: "Health", icon: "🏥" },
    { name: "Snacks", icon: "☕" },
    { name: "Rent", icon: "🏠" },
    { name: "Other", icon: "📦" }
];

const incomeCategories = [
    { name: "Salary", icon: "💼" },
    { name: "Pocket Money", icon: "💰" },
    { name: "Freelance", icon: "💻" },
    { name: "Gift", icon: "🎁" },
    { name: "Other", icon: "📦" }
];

let selectedCategory = "Food";

function renderCategories() {
    const categories = typeInput.value === "income"
        ? incomeCategories
        : expenseCategories;

    categoryGrid.innerHTML = "";

    categories.forEach(function(category) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "category-btn";
        button.dataset.category = category.name;
        button.textContent = category.icon + " " + category.name;

        if (category.name === selectedCategory) {
            button.classList.add("active");
        }

        categoryGrid.appendChild(button);
    });

    if (!categories.some(category => category.name === selectedCategory)) {
        selectedCategory = categories[0].name;
        renderCategories();
    }
}

categoryGrid.addEventListener("click", function(event) {
    const button = event.target.closest(".category-btn");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".category-btn").forEach(function(item) {
        item.classList.remove("active");
    });

    button.classList.add("active");
});

typeInput.addEventListener("change", function() {
    selectedCategory = typeInput.value === "income"
        ? "Salary"
        : "Food";

    renderCategories();
});

renderCategories();

// ==================================
// LOAD SAVED TRANSACTIONS
// ==================================

let transactions = [];

try {
    const savedData = localStorage.getItem("transactions");
    const parsedData = savedData ? JSON.parse(savedData) : [];

    transactions = Array.isArray(parsedData)
        ? parsedData.filter(transaction =>
            transaction &&
            typeof transaction.id === "number" &&
            typeof transaction.amount === "number" &&
            Number.isFinite(transaction.amount) &&
            typeof transaction.description === "string" &&
            typeof transaction.category === "string" &&
            typeof transaction.date === "string" &&
            ["income", "expense"].includes(transaction.type)
        )
        : [];
} catch (error) {
    transactions = [];
    console.error("Could not load saved transactions:", error);
}

// ==================================
// SAVE TRANSACTIONS
// ==================================

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// ==================================
// ADD TRANSACTION
// ==================================

addButton.addEventListener("click", function() {

    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const description = descriptionInput.value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (!date || date > getLocalDate()) {
        alert("Please select a valid date.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        amount: amount,
        category: selectedCategory,
        description: description,
        date: date,
        type: typeInput.value
    };

    transactions.push(transaction);

    saveTransactions();

    amountInput.value = "";
    descriptionInput.value = "";

    dateInput.value = getLocalDate();

    displayTransactions();
    updateSummary();
    generateReport();
});

// ==================================
// DISPLAY TRANSACTIONS
// ==================================

function displayTransactions() {

    transactionList.innerHTML = "";

    const filter = historyFilter.value;

    const filteredTransactions = transactions
        .filter(transaction =>
            filter === "all" || transaction.type === filter
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date) || b.id - a.id
        );

    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No transactions found yet.";

        transactionList.appendChild(message);
        return;
    }

    filteredTransactions.forEach(function(transaction) {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const heading = document.createElement("h4");
        heading.textContent =
            transaction.category +
            (transaction.description ? " - " + transaction.description : "");

        const dateText = document.createElement("small");
        const day = new Date(
            ...transaction.date.split("-").map(Number).slice(0, 1),
            Number(transaction.date.split("-")[1]) - 1,
            Number(transaction.date.split("-")[2])
        );

        dateText.textContent =
            formatDate(transaction.date) + " (" +
            new Date(
                Number(transaction.date.slice(0, 4)),
                Number(transaction.date.slice(5, 7)) - 1,
                Number(transaction.date.slice(8, 10))
            ).toLocaleDateString("en-IN", { weekday: "long" }) + ")";

        const amount = document.createElement("p");

        amount.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            "₹" + transaction.amount.toFixed(2);

        amount.style.color =
            transaction.type === "income" ? "#16a34a" : "#ef4444";

        details.appendChild(heading);
        details.appendChild(dateText);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editTransaction(transaction.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(actions);

        transactionList.appendChild(item);
    });
}

// ==================================
// EDIT TRANSACTION
// ==================================

function editTransaction(id) {

    const transaction = transactions.find(item => item.id === id);

    if (!transaction) return;

    const newAmount = prompt(
        "Enter updated amount:",
        transaction.amount
    );

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const newDescription = prompt(
        "Enter description (optional):",
        transaction.description
    );

    if (newDescription === null) return;

    const newDate = prompt(
        "Enter date (YYYY-MM-DD):",
        transaction.date
    );

    if (newDate === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    const [year, month, day] = newDate.split("-").map(Number);
    const checkDate = new Date(year, month - 1, day);

    if (
        checkDate.getFullYear() !== year ||
        checkDate.getMonth() !== month - 1 ||
        checkDate.getDate() !== day ||
        newDate > getLocalDate()
    ) {
        alert("Please enter a valid date.");
        return;
    }

    transaction.amount = amount;
    transaction.description = newDescription.trim();
    transaction.date = newDate;

    saveTransactions();
    refreshApp();
}

// ==================================
// DELETE TRANSACTION
// ==================================

function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    refreshApp();
}

// ==================================
// TOTAL INCOME AND EXPENSES
// ==================================

function updateSummary() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = "₹" + totalIncome.toFixed(2);
    expensesDisplay.textContent = "₹" + totalExpenses.toFixed(2);
    balanceDisplay.textContent = "₹" + balance.toFixed(2);
}

// ==================================
// DAILY, WEEKLY AND MONTHLY REPORTS
// ==================================

function generateReport() {

    const selectedDate = reportDate.value || getLocalDate();
    const type = reportType.value;

    const [year, month, day] = selectedDate.split("-").map(Number);

    const referenceDate = new Date(year, month - 1, day);

    let startDate;
    let endDate;

    if (type === "daily") {

        startDate = selectedDate;
        endDate = selectedDate;

    } else if (type === "weekly") {

        const start = new Date(referenceDate);

        const dayOfWeek = (start.getDay() + 6) % 7;

        start.setDate(start.getDate() - dayOfWeek);

        const end = new Date(start);
        end.setDate(start.getDate() + 6);

        startDate = getDateString(start);
        endDate = getDateString(end);

    } else {

        startDate = `${year}-${String(month).padStart(2, "0")}-01`;

        endDate = getDateString(
            new Date(year, month, 0)
        );
    }

    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {

        if (
            transaction.date >= startDate &&
            transaction.date <= endDate
        ) {

            if (transaction.type === "income") {
                income += transaction.amount;
            } else {
                expenses += transaction.amount;
            }

        }

    });

    reportIncome.textContent = "₹" + income.toFixed(2);
    reportExpenses.textContent = "₹" + expenses.toFixed(2);
    reportBalance.textContent = "₹" + (income - expenses).toFixed(2);

    reportPeriod.textContent =
        type === "daily"
            ? "Report for " + formatDate(selectedDate)
            : type === "weekly"
                ? "Week: " + formatDate(startDate) + " – " + formatDate(endDate)
                : "Month: " + referenceDate.toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric"
                });
}

function getDateString(date) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ==================================
// FILTER AND REPORT EVENTS
// ==================================

historyFilter.addEventListener("change", displayTransactions);

reportType.addEventListener("change", generateReport);

reportDate.addEventListener("change", generateReport);

// ==================================
// REFRESH APPLICATION
// ==================================

function refreshApp() {
    displayTransactions();
    updateSummary();
    generateReport();
}

// INITIALIZE APPLICATION

refreshApp();
