
import { parseCron, CronError } from './parser.js';
import { describeCron } from './describe.js';
import { nextRuns } from './schedule.js';


const els = {
  input:       document.getElementById('cron-input'),
  error:       document.getElementById('error-area'),
  results:     document.getElementById('results-area'),
  description: document.getElementById('description-output'),
  runsList:    document.getElementById('runs-list'),
};

const RUNS_TO_SHOW = 5;
const DEBOUNCE_MS = 300;


const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  weekday: 'short',
  day:     '2-digit',
  month:   'short',
  hour:    '2-digit',
  minute:  '2-digit',
  hour12:  false,
});


function process(expression) {
  
  if (expression.trim() === '') {
    showNeutral();
    return;
  }

  try {
    const fields = parseCron(expression);
    const description = describeCron(fields);
    const runs = nextRuns(fields, RUNS_TO_SHOW);
    showResults(description, runs);
  } catch (err) {
    if (err instanceof CronError) {
      
      showError(err.message);
    } else {
      
      console.error('[cron] error inesperado:', err);
      showError('Algo salió mal procesando la expresión.');
    }
  }
}


function showNeutral() {
  els.error.style.display = 'none';
  els.results.style.display = 'none';
}

function showError(message) {
  els.error.textContent = message;
  els.error.style.display = 'block';
  els.results.style.display = 'none';
}

function showResults(description, runs) {
  els.error.style.display = 'none';
  els.description.textContent = description;
  renderRuns(runs);
  els.results.style.display = 'block';
}

function renderRuns(runs) {
  
  if (runs.length === 0) {
    const li = document.createElement('li');
    li.className = 'run-item run-empty';
    li.textContent = 'Esta expresión no se ejecuta nunca.';
    els.runsList.replaceChildren(li);
    return;
  }

  
  const items = runs.map((date) => {
    const li = document.createElement('li');
    li.className = 'run-item';
    li.textContent = dateFormatter.format(date);
    return li;
  });
  els.runsList.replaceChildren(...items);
}


function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const debouncedProcess = debounce(process, DEBOUNCE_MS);


els.input.addEventListener('input', (e) => debouncedProcess(e.target.value));


process(els.input.value);