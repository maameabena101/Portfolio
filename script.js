const convertBtn = document.getElementById("convertBtn");
const amountInput = document.getElementById("amount");
const currencySelect = document.getElementById("currency");
const resultDisplay = document.getElementById("result");
const historyList = document.getElementById("history");

// Load history from local storage
function loadHistory() {
    const history = JSON.parse(localStorage.getItem("conversionHistory")) || [];
    historyList.innerHTML = "";
    history.slice(-5).reverse().forEach(entry => {
        const li = document.createElement("li");
        li.textContent = `${entry.date} - ${entry.fromSymbol}${entry.amount} → ${entry.toSymbol}${entry.result}`;
        historyList.appendChild(li);
    });
}

// Convert using live API
async function convertCurrency(amount, from, to) {
    try {
        const response = await fetch(`https://api.exchangerate.host/convert?from=${from}&to=${to}&amount=${amount}`);
        const data = await response.json();
        return data.result;
    } catch (error) {
        console.error(error);
        return null;
    }
}

convertBtn.addEventListener("click", async () => {
    const amount = parseFloat(amountInput.value);
    if (isNaN(amount)) {
        resultDisplay.textContent = "Enter a valid number!";
        return;
    }

    let from, to, fromSymbol, toSymbol;
    if (currencySelect.value === "GHS_TO_USD") {
        from = "GHS"; to = "USD"; fromSymbol = "GH₵"; toSymbol = "$";
    } else {
        from = "USD"; to = "GHS"; fromSymbol = "$"; toSymbol = "GH₵";
    }

    resultDisplay.textContent = "Converting… ⏳";

    const converted = await convertCurrency(amount, from, to);

    if (converted !== null) {
        resultDisplay.textContent = `${toSymbol}${converted.toFixed(2)}`;

        // Save to history
        const history = JSON.parse(localStorage.getItem("conversionHistory")) || [];
        history.push({
            date: new Date().toLocaleString(),
            amount,
            fromSymbol,
            toSymbol,
            result: converted.toFixed(2)
        });
        localStorage.setItem("conversionHistory", JSON.stringify(history));
        loadHistory();
    } else {
        resultDisplay.textContent = "Error fetching rate!";
    }
});

// Load history on page load
loadHistory();
