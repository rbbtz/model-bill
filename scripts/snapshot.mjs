// Saves today's prices, so the page works offline and shows its date.
import { writeFileSync } from 'node:fs';
import { tidy } from '../src/core.js';
const { data } = await (await fetch('https://openrouter.ai/api/v1/models')).json();
const models = tidy(data);
writeFileSync(new URL('../data/prices.json', import.meta.url), JSON.stringify({ read: new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }), models }));
console.log(models.length, 'priced,', models.filter((m) => m.score !== null).length, 'with a score');
