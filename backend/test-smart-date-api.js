const date = '2026-10-04';
const [year, month, day] = date.split('-').map(Number);
const targetEnd = new Date(Date.UTC(year, month - 1, day, 18, 30, 0));
console.log(targetEnd.toISOString());
