class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
        this.history = JSON.parse(localStorage.getItem('calcHistory')) || [];
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === '0') return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '' || this.currentOperand === '-') {
            this.currentOperand = '0';
        }
    }

    appendNumber(number) {
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            if (number === '.' && this.currentOperand.includes('.')) return;
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        const expression = `${this.previousOperand} ${this.operation} ${this.currentOperand}`;
        this.addToHistory(expression, computation);
        
        this.currentOperand = this.roundResult(computation);
        this.operation = undefined;
        this.previousOperand = '';
    }

    roundResult(number) {
        return Math.round(number * 100000000) / 100000000;
    }

    percentage() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = this.roundResult(current / 100);
    }

    scientificFunction(func) {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        let result;
        const radians = (current * Math.PI) / 180;

        switch (func) {
            case 'sin':
                result = Math.sin(radians);
                break;
            case 'cos':
                result = Math.cos(radians);
                break;
            case 'tan':
                result = Math.tan(radians);
                break;
            case 'sqrt':
                if (current < 0) {
                    this.showError('Invalid input');
                    return;
                }
                result = Math.sqrt(current);
                break;
            case 'pow':
                result = Math.pow(current, 2);
                break;
            case 'log':
                if (current <= 0) {
                    this.showError('Invalid input');
                    return;
                }
                result = Math.log10(current);
                break;
            default:
                return;
        }

        const expression = `${func}(${current})`;
        this.addToHistory(expression, result);
        this.currentOperand = this.roundResult(result);
    }

    showError(message) {
        this.currentOperand = message;
        this.currentOperandElement.classList.add('error');
        setTimeout(() => {
            this.clear();
            this.updateDisplay();
            this.currentOperandElement.classList.remove('error');
        }, 2000);
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;

        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        if (typeof this.currentOperand === 'string' && this.currentOperand.includes('Cannot')) {
            this.currentOperandElement.textContent = this.currentOperand;
        } else {
            this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        }

        if (this.operation != null) {
            this.previousOperandElement.textContent = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }

    addToHistory(expression, result) {
        const historyItem = {
            expression,
            result: this.roundResult(result),
            timestamp: Date.now()
        };
        this.history.unshift(historyItem);
        if (this.history.length > 50) this.history.pop();
        localStorage.setItem('calcHistory', JSON.stringify(this.history));
        displayHistory();
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('calcHistory');
        displayHistory();
    }
}

// Initialize calculator
const previousOperandElement = document.querySelector('[data-previous]');
const currentOperandElement = document.querySelector('[data-current]');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Event delegation for buttons
document.querySelector('[data-buttons]').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;

    if (button.hasAttribute('data-number')) {
        calculator.appendNumber(button.textContent);
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-operator')) {
        calculator.chooseOperation(button.textContent);
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-equals')) {
        calculator.compute();
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-clear')) {
        calculator.clear();
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-delete')) {
        calculator.delete();
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-decimal')) {
        calculator.appendNumber('.');
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-percent')) {
        calculator.percentage();
        calculator.updateDisplay();
    }

    if (button.hasAttribute('data-function')) {
        calculator.scientificFunction(button.dataset.function);
        calculator.updateDisplay();
    }
});

// Keyboard support
document.addEventListener('keydown', e => {
    if (e.key >= '0' && e.key <= '9') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }

    if (e.key === '.') {
        calculator.appendNumber('.');
        calculator.updateDisplay();
    }

    if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    }

    if (e.key === '*') {
        calculator.chooseOperation('×');
        calculator.updateDisplay();
    }

    if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
    }

    if (e.key === 'Enter' || e.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
    }

    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }

    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }

    if (e.key === '%') {
        calculator.percentage();
        calculator.updateDisplay();
    }
});

// Theme toggle
const themeBtn = document.getElementById('themeBtn');
const savedTheme = localStorage.getItem('theme') || 'dark';

if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeBtn.querySelector('.icon').textContent = '☀️';
}

themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    themeBtn.querySelector('.icon').textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
});

// Scientific mode toggle
const modeBtn = document.getElementById('modeBtn');
const scientificButtons = document.querySelector('[data-scientific]');

modeBtn.addEventListener('click', () => {
    scientificButtons.classList.toggle('active');
    modeBtn.classList.toggle('active');
    modeBtn.textContent = scientificButtons.classList.contains('active') ? 'Standard' : 'Scientific';
});

// History display
const historyList = document.querySelector('[data-history]');

function displayHistory() {
    historyList.innerHTML = '';
    
    if (calculator.history.length === 0) {
        historyList.innerHTML = '<div style="color: var(--text-secondary); text-align: center; padding: 20px;">No history yet</div>';
        return;
    }

    calculator.history.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="expression">${item.expression}</div>
            <div class="result">= ${calculator.getDisplayNumber(item.result)}</div>
        `;
        historyItem.addEventListener('click', () => {
            calculator.currentOperand = item.result.toString();
            calculator.updateDisplay();
        });
        historyList.appendChild(historyItem);
    });
}

// Clear history
document.getElementById('clearHistory').addEventListener('click', () => {
    calculator.clearHistory();
});

// Initial display
calculator.updateDisplay();
displayHistory();
