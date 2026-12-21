import { icon } from './icons.js';

type Day = {day: string; received: number; issued: number};
export interface Overview {
  totals: Record<'parts'|'available'|'orders'|'repairs'|'lines'|'debtUnits'|'debt'|'zero'|'low'|'healthy',number>;
  days: Day[];
}

const fmt = (value: number) => value.toLocaleString('en-US');
const date = (day: string) => new Date(day + 'T12:00:00');
const label = (day: string) => date(day).toLocaleDateString('en-US', {month:'short',day:'numeric'});
const get = (id: string) => document.getElementById(id)!;
const range = get('chartRange') as HTMLSelectElement;
let history: Day[] = [];

export function renderOverview({ totals: t, days }: Overview) {
  history = days;
  get('dashDate').innerHTML = icon('calendar') + date(days[days.length - 1].day)
    .toLocaleDateString('en-US',{weekday:'long', month:'long', day:'numeric', year:'numeric'});
  const cards = [
    ['parts', 'box', 'Total parts', t.parts, 'Unique part codes'],
    ['available', 'layers', 'Available units', t.available, 'Units on hand, excluding debt'],
    ['orders', 'truck', 'Pending orders', t.orders, 'Ordered or partially received'],
    ['repairs', 'tool', 'Open repairs', t.repairs, 'Open repair jobs'],
  ] as const;
  get('metrics').innerHTML = cards.map(([go, glyph, name, value, description]) =>
    `<button class="metric" data-go="${go}" title="${description}">
       <span class="metric-icon">${icon(glyph)}</span>
       <span class="metric-label">${name}</span><strong>${fmt(value)}</strong>
       ${icon('next')}
     </button>`).join('');

  const states = [
    ['healthy','In stock', t.healthy,'Above minimum'],
    ['reorder','Low stock', t.low,'Positive, at or below minimum'],
    ['zero','Out of stock', t.zero,'Zero quantity'],
    ['debt','Parts debt', t.debt,fmt(t.debtUnits) + ' units owed']
  ] as const;
  let offset = 0;
  const segments = states.map(([id,,count]) => {
    const share = count / (t.lines || 1) * 100;
    const gap = share === 100 ? 0 : Math.min(0.65, share / 4);
    const arc = `<circle class="${id}" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="${share-gap} 100" stroke-dashoffset="${-offset}" />`;
    offset += share;
    return count ? arc : '';
  }).join('');
  get('stockStatus').innerHTML = `
    <div class="ring">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51" />${segments}</svg>
      <div><strong>${fmt(t.lines)}</strong>Stock lines</div>
    </div>
    <div class="status-list">${states.map(([id,name,count,title]) =>
      `<button class="plain status-row ${id}" data-go="${id}" title="${title}"><i></i>${name}<b>${fmt(count)}</b>${icon('next')}</button>`).join('')}
    </div>`;
  drawMovement();
}

// Use HTML labels outside the SVG so resizing never distorts text or the stroke width.
function drawMovement() {
  const days = history.slice(-Number(range.value));
  const el = get('movementChart');
  if (!days.length) return;
  const max = Math.max(...days.flatMap(d => [d.received,d.issued]));
  if (!max) {
    el.innerHTML = '<div class="dash-empty">No stock received or issued in this period.</div>';
    return;
  }
  const unit = Math.pow(10, Math.floor(Math.log10(max / 4)));
  const step = Math.max(1, Math.ceil(max / 4 / unit) * unit);
  const x = (i: number) => i / (days.length - 1) * 100;
  const y = (value: number) => 100 - value / (step * 4) * 100;
  const series = (key: 'received'|'issued') => {
    // Horizontal control points keep the curve within actual daily extrema.
    const path = days.map((d,i) => {
      if (!i) return `M0 ${y(d[key])}`;
      const dx = 34 / (days.length - 1);
      return `C${x(i-1)+dx} ${y(days[i-1][key])} ${x(i)-dx} ${y(d[key])} ${x(i)} ${y(d[key])}`;
    }).join(' ');
    return `<g class="${key}"><defs><linearGradient id="${key}Fill" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="currentColor" stop-opacity=".16"/><stop offset="100%" stop-color="currentColor" stop-opacity=".01"/>
    </linearGradient></defs>
    <path d="${path} L100 100 H0 Z" fill="url(#${key}Fill)"/>
    <path d="${path}" vector-effect="non-scaling-stroke" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.5"/></g>`;
  };
  const sum = (key: 'received'|'issued') => fmt(days.reduce((n,d) => n+d[key],0));
  const ticks = days.length === 30 ? 6 : 7;
  el.innerHTML = `
    <div class="plot-key"><span class="received"><i></i>Stock In <b>${sum('received')}</b></span>
      <span class="issued"><i></i>Stock Out <b>${sum('issued')}</b></span></div>
    <div class="plot">
      ${[0,1,2,3,4].map(i => `<div class="guide" style="bottom:${i*25}%"><span>${fmt(i*step)}</span></div>`).join('')}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${series('received')}${series('issued')}</svg>
      ${Array.from({length:ticks},(_,i) => {
        const idx = Math.round(i*(days.length-1)/(ticks-1));
        return `<span class="tick" style="left:${x(idx)}%">${label(days[idx].day)}</span>`;
      }).join('')}
      ${days.map((d,i) => `<div class="point" tabindex="0" style="left:${x(i)}%;width:${100/(days.length-1)}%">
        <i class="received" style="top:${y(d.received)}%"></i><i class="issued" style="top:${y(d.issued)}%"></i>
        <div class="point-info" style="${i>=days.length/2?'right':'left'}:50%"><b>${label(d.day)}</b><br>Stock In &nbsp; ${fmt(d.received)}<br>Stock Out &nbsp; ${fmt(d.issued)}</div>
      </div>`).join('')}
    </div>`;
}
range.addEventListener('change',drawMovement);
