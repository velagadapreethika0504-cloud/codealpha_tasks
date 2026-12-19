
// ==========================================
// SMART CALCULATOR
// ==========================================

const currentElement = document.getElementById("currentOperand");
const previousElement = document.getElementById("previousOperand");
const statusElement = document.getElementById("statusMessage");
const historyList = document.getElementById("historyList");
const toast = document.getElementById("toast");

let currentOperand = "0";
let previousOperand = "";
let operator = null;
let shouldResetScreen = false;
let history = JSON.parse(localStorage.getItem("calcHistory") || "[]");

// ==========================================
// DISPLAY
// ==========================================

function updateDisplay() {
    currentElement.textContent = currentOperand;

    previousElement.textContent = operator
        ? `${previousOperand} ${operator}`
        : "";
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 1800);
}

// ==========================================
// NUMBER INPUT
// ==========================================

function appendNumber(number) {
    if (currentOperand === "Error") clearCalculator();

    if (shouldResetScreen) {
        currentOperand = number === "." ? "0." : number;
        shouldResetScreen = false;
        updateDisplay();
        return;
    }

    if (number === "." && currentOperand.includes(".")) return;

    if (currentOperand.length >= 15) return;

    if (currentOperand === "0" && number !== ".") {
        currentOperand = number;
    } else {
        currentOperand += number;
    }

    statusElement.textContent = "Calculating... ✨";
    updateDisplay();
}

// ==========================================
// OPERATORS
// ==========================================

function chooseOperator(selectedOperator) {
    if (currentOperand === "Error") return;

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousOperand = currentOperand;
    operator = selectedOperator;
    shouldResetScreen = true;

    statusElement.textContent = "Choose the next number";
    updateDisplay();
}

// ==========================================
// CALCULATE
// ==========================================

function calculate() {
    if (!operator || previousOperand === "") return;

    const first = Number(previousOperand);
    const second = Number(currentOperand);

    if (!Number.isFinite(first) || !Number.isFinite(second)) return;

    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "−":
            result = first - second;
            break;

        case "×":
            result = first * second;
            break;

        case "÷":
            if (second === 0) {
                currentOperand = "Error";
                previousOperand = "";
                operator = null;
                shouldResetScreen = true;

                statusElement.textContent = "Cannot divide by zero";
                updateDisplay();
                return;
            }

            result = first / second;
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        currentOperand = "Error";
        previousOperand = "";
        operator = null;
        shouldResetScreen = true;
        statusElement.textContent = "Invalid calculation";
        updateDisplay();
        return;
    }

    const expression = `${previousOperand} ${operator} ${currentOperand}`;
    const formattedResult = Number(result.toPrecision(12)).toString();

    addToHistory(expression, formattedResult);

    previousElement.textContent = expression + " =";

    currentOperand = formattedResult;
    previousOperand = "";
    operator = null;
    shouldResetScreen = true;

    statusElement.textContent = "Calculation completed ✓";
    updateDisplay();
}

// ==========================================
// CLEAR
// ==========================================

function clearCalculator() {
    currentOperand = "0";
    previousOperand = "";
    operator = null;
    shouldResetScreen = false;

    statusElement.textContent = "Ready to calculate ✨";
    updateDisplay();
}

// ==========================================
// DELETE
// ==========================================

function deleteNumber() {
    if (shouldResetScreen || currentOperand === "Error") {
        currentOperand = "0";
        shouldResetScreen = false;
    } else {
        currentOperand = currentOperand.slice(0, -1) || "0";
    }

    updateDisplay();
}

// ==========================================
// PERCENTAGE
// ==========================================

function calculatePercentage() {
    if (currentOperand === "Error") return;

    currentOperand = String(Number(currentOperand) / 100);
    statusElement.textContent = "Percentage calculated";
    updateDisplay();
}

// ==========================================
// POSITIVE / NEGATIVE
// ==========================================

function changeSign() {
    if (currentOperand === "Error" || currentOperand === "0") return;

    currentOperand = String(Number(currentOperand) * -1);
    updateDisplay();
}

// ==========================================
// CALCULATION HISTORY
// ==========================================

function addToHistory(expression, result) {
    history.unshift({
        expression,
        result,
        date: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    });

    history = history.slice(0, 10);

    localStorage.setItem("calcHistory", JSON.stringify(history));

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (!history.length) {
        const empty = document.createElement("p");
        empty.className = "empty-history";
        empty.textContent = "Your calculations will appear here.";
        historyList.appendChild(empty);
        return;
    }

    history.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "history-item";

        const selectButton = document.createElement("button");
        selectButton.type = "button";

        const expression = document.createElement("span");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("span");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        const time = document.createElement("span");
        time.className = "history-expression";
        time.textContent = item.date;

        selectButton.append(expression, result, time);

        selectButton.addEventListener("click", () => {
            currentOperand = item.result;
            previousOperand = "";
            operator = null;
            shouldResetScreen = true;

            statusElement.textContent = "Previous answer loaded ✨";
            updateDisplay();
            showToast("History result loaded!");
        });

        const useLabel = document.createElement("span");
        useLabel.className = "history-use";
        useLabel.textContent = "USE ↗";

        row.append(selectButton, useLabel);
        historyList.appendChild(row);
    });
}

// Clear history

document.getElementById("clearHistory").addEventListener("click", () => {
    if (!history.length) {
        showToast("History is already empty");
        return;
    }

    if (!confirm("Clear all calculation history?")) return;

    history = [];
    localStorage.removeItem("calcHistory");

    renderHistory();
    showToast("History cleared!");
});

// ==========================================
// COPY RESULT
// ==========================================

document.getElementById("copyButton").addEventListener("click", async () => {
    if (currentOperand === "Error") {
        showToast("No valid result to copy");
        return;
    }

    try {
        await navigator.clipboard.writeText(currentOperand);
        showToast("Result copied successfully!");
    } catch (error) {
        const temporaryInput = document.createElement("textarea");
        temporaryInput.value = currentOperand;
        document.body.appendChild(temporaryInput);
        temporaryInput.select();

        const copied = document.execCommand("copy");
        temporaryInput.remove();

        showToast(copied ? "Result copied!" : "Could not copy result");
    }
});

// ==========================================
// DARK / LIGHT THEME
// ==========================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(isDark) {
    document.body.classList.toggle("dark-theme", isDark);
    themeToggle.textContent = isDark ? "☀" : "☾";
    localStorage.setItem("calcTheme", isDark ? "dark" : "light");
}

const savedTheme = localStorage.getItem("calcTheme");
applyTheme(savedTheme === "dark");

themeToggle.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-theme");

    applyTheme(isDark);
    showToast(isDark ? "Dark mode enabled 🌙" : "Light mode enabled ☀");
});

// ==========================================
// BUTTON EVENTS
// ==========================================

document.querySelectorAll("[data-number]").forEach(button => {
    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });
});

document.querySelectorAll("[data-operator]").forEach(button => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});

document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        switch (button.dataset.action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteNumber();
                break;

            case "percent":
                calculatePercentage();
                break;

            case "sign":
                changeSign();
                break;

            case "calculate":
                calculate();
                break;
        }
    });
});

// ==========================================
// KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", event => {
    if (/^[0-9.]$/.test(event.key)) {
        appendNumber(event.key);
    }

    if (event.key === "+") chooseOperator("+");
    if (event.key === "-") chooseOperator("−");
    if (event.key === "*") chooseOperator("×");

    if (event.key === "/") {
        event.preventDefault();
        chooseOperator("÷");
    }

    if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    if (event.key === "Backspace") {
        deleteNumber();
    }

    if (event.key === "Escape") {
        clearCalculator();
    }

    if (event.key === "%") {
        calculatePercentage();
    }
});

// ==========================================
// START CALCULATOR
// ==========================================

renderHistory();
updateDisplay();
