const display = document.getElementById('display');
const expressionDisplay = document.getElementById('expression');
const historyList = document.getElementById('history-list');
const shell = document.querySelector('.calculator-shell');

let current = '0';
let stored = null;
let operator = null;
let waitingForOperand = false;
let expression = '';
let history = [];

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(rounded);
}

function updateDisplay() {
  display.textContent = current;
  expressionDisplay.innerHTML = expression || '&nbsp;';
}

function clearAll() {
  current = '0';
  stored = null;
  operator = null;
  waitingForOperand = false;
  expression = '';
  updateDisplay();
}

function inputDigit(digit) {
  if (current === 'Error') clearAll();
  if (waitingForOperand) {
    current = digit;
    waitingForOperand = false;
  } else {
    current = current === '0' ? digit : current + digit;
  }
  if (operator) expression = `${formatNumber(stored)} ${operator} ${current}`;
  updateDisplay();
}

function inputDecimal() {
  if (waitingForOperand) {
    current = '0.';
    waitingForOperand = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  if (operator) expression = `${formatNumber(stored)} ${operator} ${current}`;
  updateDisplay();
}

function calculate(left, right, op) {
  switch (op) {
    case '+': return left + right;
    case '−': return left - right;
    case '×': return left * right;
    case '÷': return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function chooseOperator(nextOperator) {
  const inputValue = Number.parseFloat(current);
  if (current === 'Error') return;

  if (operator && waitingForOperand) {
    operator = nextOperator;
    expression = `${formatNumber(stored)} ${operator}`;
  } else if (stored === null) {
    stored = inputValue;
  } else if (operator) {
    const result = calculate(stored, inputValue, operator);
    current = formatNumber(result);
    stored = result;
  }

  operator = nextOperator;
  waitingForOperand = true;
  expression = `${formatNumber(stored)} ${operator}`;
  updateDisplay();
}

function equals() {
  if (!operator || stored === null) return;
  const right = Number.parseFloat(current);
  const result = calculate(stored, right, operator);
  const fullExpression = `${formatNumber(stored)} ${operator} ${formatNumber(right)} =`;
  current = formatNumber(result);

  if (current !== 'Error') history.unshift({ expression: fullExpression, result: current });
  renderHistory();

  expression = fullExpression;
  stored = null;
  operator = null;
  waitingForOperand = true;
  updateDisplay();
}

function toggleSign() {
  if (current !== '0' && current !== 'Error') current = String(Number.parseFloat(current) * -1);
  updateDisplay();
}

function percent() {
  if (current !== 'Error') current = formatNumber(Number.parseFloat(current) / 100);
  updateDisplay();
}

function renderHistory() {
  if (!history.length) {
    historyList.innerHTML = '<p class="history-empty">No calculations yet</p>';
    return;
  }
  historyList.innerHTML = history.map((item, index) => `
    <div class="history-item" data-index="${index}" tabindex="0">
      <div class="history-expression">${item.expression}</div>
      <div class="history-result">${item.result}</div>
    </div>
  `).join('');
}

function handleAction(action, value) {
  if (action === 'digit') inputDigit(value);
  if (action === 'decimal') inputDecimal();
  if (action === 'operator') chooseOperator(value);
  if (action === 'equals') equals();
  if (action === 'clear') clearAll();
  if (action === 'sign') toggleSign();
  if (action === 'percent') percent();
}

document.getElementById('keypad').addEventListener('click', (event) => {
  const key = event.target.closest('.key');
  if (key) handleAction(key.dataset.action, key.dataset.value);
});

document.getElementById('history-toggle').addEventListener('click', () => {
  shell.classList.toggle('show-history');
});

document.getElementById('clear-history').addEventListener('click', () => {
  history = [];
  renderHistory();
});

historyList.addEventListener('click', (event) => {
  const item = event.target.closest('.history-item');
  if (!item) return;
  current = history[Number(item.dataset.index)].result;
  waitingForOperand = true;
  expression = '';
  updateDisplay();
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
  else if (event.key === '.') inputDecimal();
  else if (event.key === 'Enter' || event.key === '=') equals();
  else if (event.key === 'Escape') clearAll();
  else if (event.key === 'Backspace') {
    if (current !== 'Error' && current.length > 1) current = current.slice(0, -1);
    else current = '0';
    updateDisplay();
  } else if (event.key === '+') chooseOperator('+');
  else if (event.key === '-') chooseOperator('−');
  else if (event.key === '*') chooseOperator('×');
  else if (event.key === '/') {
    event.preventDefault();
    chooseOperator('÷');
  }
});

clearAll();
