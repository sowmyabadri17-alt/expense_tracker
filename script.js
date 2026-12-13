
// Get HTML elements
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const addButton = document.getElementById("addBtn");
const transactionList = document.getElementById("transactionList");

const incomeDisplay = document.getElementById("income");
const expensesDisplay = document.getElementById("expenses");
const balanceDisplay = document.getElementById("balance");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Add a new transaction
addButton.addEventListener("click", function () {

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;

    // Validate inputs
    if (description === "" || amount <= 0 || !Number.isFinite(amount)) {
        alert("Please enter a valid description and amount!");
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type
    };

    // Add transaction
    transactions.push(transaction);

    // Save transactions
    saveTransactions();

    // Clear input fields
    descriptionInput.value = "";
    amountInput.value = "";

    // Update dashboard
    displayTransactions();
});

// Save data in browser
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            transaction.description + " - ₹" +
            transaction.amount.toFixed(2) +
            " (" + transaction.type + ")";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        li.appendChild(details);
        li.appendChild(deleteButton);

        transactionList.appendChild(li);
    });

    // Calculate balance
    const balance = totalIncome - totalExpenses;

    // Update dashboard values
    incomeDisplay.textContent = "₹" + totalIncome.toFixed(2);
    expensesDisplay.textContent = "₹" + totalExpenses.toFixed(2);
    balanceDisplay.textContent = "₹" + balance.toFixed(2);
}

// Delete a transaction
function deleteTransaction(id) {

    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    displayTransactions();
}

// Display saved transactions when page loads
displayTransactions();
