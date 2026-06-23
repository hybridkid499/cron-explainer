

const MONTHS = [
  null, 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const WEEKDAYS_SINGULAR = [
  'domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado',
];
const WEEKDAYS_PLURAL = [
  'domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados',
];


const isEvery = (f) => f.terms.length === 1 && f.terms[0].kind === 'every';


const single = (f) =>
  f.terms.length === 1 && f.terms[0].kind === 'value' ? f.terms[0].value : null;
const onlyRange = (f) =>
  f.terms.length === 1 && f.terms[0].kind === 'range' ? f.terms[0] : null;
const onlyStep = (f) =>
  f.terms.length === 1 && f.terms[0].kind === 'step' ? f.terms[0] : null;


export function describeCron(fields) {
  const [minute, hour, dom, month, dow] = fields;

  const clauses = [
    describeTime(minute, hour),
    describeDays(dom, dow),
    describeMonths(month),
  ].filter(Boolean);

  return capitalize(clauses.join(', '));
}


function describeTime(minute, hour) {
  const m = single(minute);
  const h = single(hour);

  
  if (m !== null && h !== null) return clockTime(h, m);

  
  if (m === 0) {
    const hourPart = isEvery(hour) ? '' : describeHourConstraint(hour);
    return hourPart ? `cada hora en punto, ${hourPart}` : 'cada hora en punto';
  }

  const hourEvery = isEvery(hour);
  let minutePart = describeMinute(minute);
  
  if (hourEvery && m !== null) minutePart += ' de cada hora';

  const hourPart = hourEvery ? '' : describeHourConstraint(hour);
  return hourPart ? `${minutePart}, ${hourPart}` : minutePart;
}

function clockTime(h, m) {
  if (h === 0 && m === 0) return 'a medianoche';
  if (h === 12 && m === 0) return 'al mediodía';
  return `a las ${h}:${String(m).padStart(2, '0')}`;
}

function describeMinute(minute) {
  if (isEvery(minute)) return 'cada minuto';

  const st = onlyStep(minute);
  if (st) {
    return st.from === 0 && st.to === 59
      ? `cada ${st.step} minutos`
      : `cada ${st.step} minutos, entre el minuto ${st.from} y el ${st.to}`;
  }

  const m = single(minute);
  if (m !== null) return `en el minuto ${m}`;

  
  return `en los minutos ${listJoin(minute.values)}`;
}

function describeHourConstraint(hour) {
  const h = single(hour);
  if (h !== null) return `durante la hora ${h}`;

  const r = onlyRange(hour);
  if (r) return `entre las ${r.from} y las ${r.to}`;

  const st = onlyStep(hour);
  if (st) {
    return st.from === 0 && st.to === 23
      ? `cada ${st.step} horas`
      : `cada ${st.step} horas, entre las ${st.from} y las ${st.to}`;
  }

  return `en las horas ${listJoin(hour.values)}`;
}


function describeDays(dom, dow) {
  const domEvery = isEvery(dom);
  const dowEvery = isEvery(dow);

  if (domEvery && dowEvery) return '';            
  if (!domEvery && dowEvery) return describeDom(dom);
  if (domEvery && !dowEvery) return describeDow(dow);

  
  return `${describeDom(dom)} o ${describeDow(dow)}`;
}

function describeDom(dom) {
  const d = single(dom);
  if (d !== null) return `el día ${d} del mes`;

  const r = onlyRange(dom);
  if (r) return `del día ${r.from} al ${r.to} del mes`;

  const st = onlyStep(dom);
  if (st && st.from === 1 && st.to === 31) return `cada ${st.step} días`;

  return `los días ${listJoin(dom.values)} del mes`;
}

function describeDow(dow) {
  const v = single(dow);
  if (v !== null) return `los ${WEEKDAYS_PLURAL[v]}`;

  const r = onlyRange(dow);
  if (r) return `de ${WEEKDAYS_SINGULAR[r.from]} a ${WEEKDAYS_SINGULAR[r.to]}`;

  return `los ${listJoin(dow.values.map((d) => WEEKDAYS_PLURAL[d]))}`;
}


function describeMonths(month) {
  if (isEvery(month)) return '';

  const v = single(month);
  if (v !== null) return `en ${MONTHS[v]}`;

  const r = onlyRange(month);
  if (r) return `de ${MONTHS[r.from]} a ${MONTHS[r.to]}`;

  const st = onlyStep(month);
  if (st && st.from === 1 && st.to === 12) return `cada ${st.step} meses`;

  return `en ${listJoin(month.values.map((m) => MONTHS[m]))}`;
}




function listJoin(arr) {
  if (arr.length === 1) return `${arr[0]}`;
  return `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}