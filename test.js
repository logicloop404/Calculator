const fs = require('fs');

// Mock browser environment
let displayMock = { value: '' };
let calculatorMock = {
    classList: {
        toggle: function(className) {
            this[className] = !this[className];
        }
    }
};
let sciToggleBtnMock = {
    classList: {
        toggle: function(className) {
            this[className] = !this[className];
        }
    }
};
let degRadBtnMock = {
    textContent: 'RAD',
    classList: {
        toggle: function(className, state) {
            this[className] = state !== undefined ? state : !this[className];
        }
    }
};

global.document = {
    getElementById: (id) => {
        if (id === 'display') return displayMock;
        if (id === 'calculator') return calculatorMock;
        if (id === 'sci-toggle-btn') return sciToggleBtnMock;
        if (id === 'deg-rad-btn') return degRadBtnMock;
        return {
            classList: { toggle: () => {} },
            style: {}
        };
    }
};

// Load and evaluate script.js
const scriptContent = fs.readFileSync('script.js', 'utf8');
eval(scriptContent);

// Test assertions helper
function assert(condition, message) {
    if (!condition) {
        console.error(`❌ FAILED: ${message}`);
        process.exit(1);
    } else {
        console.log(`✅ PASSED: ${message}`);
    }
}

// Reset state helper
function reset() {
    displayMock.value = '';
    // Reset to RAD mode if currently in DEG
    if (degRadBtnMock.textContent === 'DEG') {
        toggleDegRad();
    }
}

console.log("Running Calculator Unit Tests...");

// Test 1: Basic Math
reset();
appendValue('2');
appendValue('+');
appendValue('3');
appendValue('*');
appendValue('4');
calculate();
assert(displayMock.value === 14, `Basic math: 2+3*4 = 14 (got ${displayMock.value})`);

// Test 2: Constants π and e
reset();
appendValue('π');
calculate();
assert(Math.abs(Number(displayMock.value) - Math.PI) < 1e-9, `Constant π matches Math.PI (got ${displayMock.value})`);

reset();
appendValue('e');
calculate();
assert(Math.abs(Number(displayMock.value) - Math.E) < 1e-9, `Constant e matches Math.E (got ${displayMock.value})`);

// Test 3: Radian Trigonometry
reset();
appendValue('sin(');
appendValue('π');
appendValue('/');
appendValue('2');
appendValue(')');
calculate();
assert(displayMock.value === 1, `sin(π/2) in Radians should be 1 (got ${displayMock.value})`);

// Test 4: Degree Trigonometry
reset();
toggleDegRad(); // Switch to DEG
assert(degRadBtnMock.textContent === 'DEG', "Button text should be DEG");
appendValue('sin(');
appendValue('90');
appendValue(')');
calculate();
assert(displayMock.value === 1, `sin(90) in Degrees should be 1 (got ${displayMock.value})`);

reset();
toggleDegRad(); // Switch to DEG
assert(degRadBtnMock.textContent === 'DEG', "Button text should be DEG");
appendValue('cos(');
appendValue('90');
appendValue(')');
calculate();
assert(displayMock.value === 0, `cos(90) in Degrees should be 0 (got ${displayMock.value})`);

// Test 5: Exponentiation
reset();
appendValue('2');
appendValue('^');
appendValue('3');
calculate();
assert(displayMock.value === 8, `2^3 should be 8 (got ${displayMock.value})`);

// Test 6: Factorial
reset();
appendValue('5');
appendValue('!');
calculate();
assert(displayMock.value === 120, `5! should be 120 (got ${displayMock.value})`);

reset();
appendValue('0');
appendValue('!');
calculate();
assert(displayMock.value === 1, `0! should be 1 (got ${displayMock.value})`);

reset();
appendValue('(');
appendValue('2');
appendValue('+');
appendValue('3');
appendValue(')');
appendValue('!');
calculate();
assert(displayMock.value === 120, `(2+3)! should be 120 (got ${displayMock.value})`);

// Test 7: Ans support
reset();
// Do a calculation first
displayMock.value = '10';
calculate(); // lastAnswer becomes "10"
// Use Ans
reset();
appendValue('Ans');
appendValue('*');
appendValue('2');
calculate();
assert(displayMock.value === 20, `Ans * 2 should be 20 (got ${displayMock.value})`);

// Test 8: Error handling
reset();
appendValue('5');
appendValue('/');
appendValue('0');
calculate();
assert(displayMock.value === 'Error', `5/0 should be Error (got ${displayMock.value})`);

reset();
appendValue('sin(');
calculate();
assert(displayMock.value === 'Error', `unmatched parenthesis sin( should be Error (got ${displayMock.value})`);

console.log("\nAll tests completed successfully!");