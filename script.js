const display = document.getElementById("display");
const calculator = document.getElementById("calculator");
const sciToggleBtn = document.getElementById("sci-toggle-btn");

let lastAnswer = "0";
let isDegrees = false; // default to RAD

function appendValue(value) {
    display.value += value;
}

function clearDisplay() {
    display.value = "";
}

function deleteLast() {
    display.value = display.value.slice(0, -1);
}

function toggleScientific() {
    calculator.classList.toggle("scientific-active");
    sciToggleBtn.classList.toggle("sci-active");
}

function toggleDegRad() {
    isDegrees = !isDegrees;
    const btn = document.getElementById("deg-rad-btn");
    btn.textContent = isDegrees ? "DEG" : "RAD";
    btn.classList.toggle("deg-active", isDegrees);
}

// Helper mathematical functions for evaluation
function sinDeg(x) {
    const angle = isDegrees ? (x * Math.PI / 180) : x;
    return Math.sin(angle);
}

// Helper with rounding to 15 decimal places for cos to handle precision issues (e.g. cos(90) = 0)
function cosDeg(x) {
    const angle = isDegrees ? (x * Math.PI / 180) : x;
    const val = Math.cos(angle);
    return Math.abs(val) < 1e-15 ? 0 : val;
}

function tanDeg(x) {
    const angle = isDegrees ? (x * Math.PI / 180) : x;
    const val = Math.tan(angle);
    return Math.abs(val) > 1e15 ? Infinity : val;
}

function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    // Check if integer
    if (n % 1 !== 0) return NaN;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

function calculate() {
    let expression = display.value;
    if (!expression) return;

    let evalExpression = expression;

    // 1. Replace Ans first
    evalExpression = evalExpression.replace(/Ans/g, `(${lastAnswer})`);

    // 2. Replace constants
    evalExpression = evalExpression.replace(/π/g, 'Math.PI');
    evalExpression = evalExpression.replace(/e/g, 'Math.E');

    // 3. Replace trig functions
    evalExpression = evalExpression.replace(/sin\(/g, 'sinDeg(');
    evalExpression = evalExpression.replace(/cos\(/g, 'cosDeg(');
    evalExpression = evalExpression.replace(/tan\(/g, 'tanDeg(');

    // 4. Replace logs
    evalExpression = evalExpression.replace(/log\(/g, 'Math.log10(');
    evalExpression = evalExpression.replace(/ln\(/g, 'Math.log(');

    // 5. Replace square root
    evalExpression = evalExpression.replace(/√\(/g, 'Math.sqrt(');

    // 6. Replace exponentiation
    evalExpression = evalExpression.replace(/\^/g, '**');

    // 7. Replace factorial using a regex loop to handle numbers and parenthesized groups
    let factorialRegex = /(\d+(?:\.\d+)?|\([^)]+\))!/g;
    let iterations = 0;
    while (factorialRegex.test(evalExpression) && iterations < 100) {
        evalExpression = evalExpression.replace(factorialRegex, 'factorial($1)');
        iterations++;
    }

    try {
        // Safe evaluation
        let result = eval(evalExpression);

        if (typeof result === 'number') {
            if (isNaN(result) || !isFinite(result)) {
                display.value = "Error";
                return;
            }
            // Round to 10 decimal places to handle float precision issues
            if (result % 1 !== 0) {
                result = parseFloat(result.toFixed(10));
            }
        } else if (result === undefined) {
            display.value = "";
            return;
        }

        display.value = result;
        lastAnswer = result.toString();
    } catch (e) {
        display.value = "Error";
    }
}