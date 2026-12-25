// Prices one job on every model. Prices are dollars per token, as OpenRouter lists them.
const DAYS = 365 / 12;
export function tidy(raw) {
  return raw
    .filter((m) => !m.id.includes(':') && !m.id.startsWith('~') && Number(m.pricing?.prompt) > 0 && Number(m.pricing?.completion) > 0 && m.architecture?.output_modalities?.includes('text'))
    .map((m) => {
      const [maker, ...rest] = m.name.split(': ');
      return { id: m.id, maker: rest.length ? maker : m.id.split('/')[0], name: rest.join(': ') || m.name, in: Number(m.pricing.prompt), out: Number(m.pricing.completion), read: m.pricing.input_cache_read ? Number(m.pricing.input_cache_read) : null, room: m.context_length, score: m.benchmarks?.artificial_analysis?.intelligence_index ?? null, open: Boolean(m.is_open_weight), sees: m.architecture.input_modalities?.includes('image') || false };
    });
}
export function monthly(m, job) {
  const kept = m.read === null ? 0 : job.repeat;
  const each = job.input * (1 - kept) * m.in + job.input * kept * (m.read ?? 0) + job.output * m.out;
  return each * job.perDay * DAYS;
}
export function shop(models, job) {
  return models
    .filter((m) => m.score !== null && m.score >= job.least && m.room >= job.input + job.output && (!job.sees || m.sees) && (!job.open || m.open))
    .map((m) => ({ ...m, cost: monthly(m, job) }))
    .sort((a, b) => a.cost - b.cost || b.score - a.score);
}
// Models that nothing else beats on both price and score.
export function best(list) {
  let top = -1;
  return list.filter((m) => (m.score > top ? ((top = m.score), true) : false));
}
export function money(n) {
  if (n < 1) return `$${n.toFixed(2)}`;
  if (n < 1e6) return `$${Math.round(n).toLocaleString('en-US')}`;
  return `$${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million`;
}
export function headline(list) {
  if (!list.length) return 'No model fits this job.';
  if (list.length === 1) return `One model fits. It costs ${money(list[0].cost)} a month.`;
  return `The same job costs ${money(list[0].cost)} or ${money(list.at(-1).cost)} a month.`;
}
