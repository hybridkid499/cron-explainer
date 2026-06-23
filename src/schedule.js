
function bothDaysRestricted(dom, dow) {
  const domEvery = dom.terms.length === 1 && dom.terms[0].kind === 'every';
  const dowEvery = dow.terms.length === 1 && dow.terms[0].kind === 'every';
  return !domEvery && !dowEvery;
}


function matches(date, fields) {
  const [minute, hour, dom, month, dow] = fields;

  
  const baseMatch =
    minute.values.includes(date.getMinutes()) &&
    hour.values.includes(date.getHours()) &&
    month.values.includes(date.getMonth() + 1); 

  if (!baseMatch) return false;

  const domMatch = dom.values.includes(date.getDate());
  const dowMatch = dow.values.includes(date.getDay()); 

  
  return bothDaysRestricted(dom, dow)
    ? domMatch || dowMatch
    : domMatch && dowMatch;
}


export function nextRuns(fields, count = 5, from = new Date()) {
  const runs = [];

  
  const cursor = new Date(from);
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  
  const MAX_ITERATIONS = 4 * 366 * 24 * 60;
  let iterations = 0;

  while (runs.length < count && iterations < MAX_ITERATIONS) {
    if (matches(cursor, fields)) {
      runs.push(new Date(cursor)); 
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
    iterations++;
  }

  return runs;
}