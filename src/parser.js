
const FIELDS = [
  { name: 'minute',     min: 0, max: 59 },
  { name: 'hour',       min: 0, max: 23 },
  { name: 'dayOfMonth', min: 1, max: 31 },
  { name: 'month',      min: 1, max: 12 },
  { name: 'dayOfWeek',  min: 0, max: 6 }, 
];


export class CronError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CronError';
  }
}


export function parseCron(expression) {
  if (typeof expression !== 'string' || expression.trim() === '') {
    throw new CronError('La expresión está vacía.');
  }

  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new CronError(
      `Una expresión cron tiene 5 campos separados por espacios; recibí ${parts.length}.`
    );
  }

  return FIELDS.map((field, i) => parseField(parts[i], field));
}


function parseField(raw, field) {
  const parsed = raw.split(',').map((term) => parseTerm(term, field));

  
  const values = [...new Set(parsed.flatMap((t) => t.values))].sort((a, b) => a - b);

  return {
    name: field.name,
    source: raw,
    terms: parsed.map((t) => t.term), 
    values,                            
  };
}


function parseTerm(term, field) {
  if (term === '') {
    throw new CronError(`Campo "${field.name}": término vacío (¿una coma de más?).`);
  }

  
  if (term.includes('/')) {
    const segments = term.split('/');
    if (segments.length !== 2) {
      throw new CronError(`Campo "${field.name}": "${term}" tiene más de un "/".`);
    }
    const [base, stepRaw] = segments;
    const step = toStep(stepRaw, field);

    
    let from, to;
    if (base === '*') {
      [from, to] = [field.min, field.max];
    } else if (base.includes('-')) {
      [from, to] = parseRangeBounds(base, field);
    } else {
      throw new CronError(
        `Campo "${field.name}": el paso requiere "*" o un rango (ej: */5, 1-10/2), no "${base}".`
      );
    }

    const values = [];
    for (let v = from; v <= to; v += step) values.push(v);
    return { term: { kind: 'step', from, to, step }, values };
  }

  
  if (term === '*') {
    return { term: { kind: 'every' }, values: range(field.min, field.max) };
  }

  
  if (term.includes('-')) {
    const [from, to] = parseRangeBounds(term, field);
    return { term: { kind: 'range', from, to }, values: range(from, to) };
  }

  
  const value = toValue(term, field);
  return { term: { kind: 'value', value }, values: [value] };
}



function parseRangeBounds(raw, field) {
  const bounds = raw.split('-');
  if (bounds.length !== 2) {
    throw new CronError(`Campo "${field.name}": rango inválido "${raw}".`);
  }
  const from = toValue(bounds[0], field);
  const to = toValue(bounds[1], field);
  if (from > to) {
    throw new CronError(
      `Campo "${field.name}": en "${raw}" el inicio (${from}) es mayor que el fin (${to}).`
    );
  }
  return [from, to];
}


function toValue(str, field) {
  if (!/^\d+$/.test(str)) {
    throw new CronError(`Campo "${field.name}": "${str}" no es un número válido.`);
  }
  const n = Number(str);
  if (n < field.min || n > field.max) {
    throw new CronError(
      `Campo "${field.name}": ${n} fuera de rango (permitido: ${field.min}-${field.max}).`
    );
  }
  return n;
}


function toStep(str, field) {
  if (!/^\d+$/.test(str)) {
    throw new CronError(`Campo "${field.name}": el paso "${str}" no es un número.`);
  }
  const n = Number(str);
  if (n < 1) {
    throw new CronError(`Campo "${field.name}": el paso debe ser ≥ 1.`);
  }
  return n;
}

function range(from, to) {
  const out = [];
  for (let v = from; v <= to; v++) out.push(v);
  return out;
}