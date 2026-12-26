/* MintSS OS 3.0 · Clock (Mint+1 extra) */

import { h, dateString } from '../os/ui.mjs';

const ZONES = [
  { label: 'Local', zone: undefined },
  { label: 'UTC', zone: 'UTC' },
  { label: 'New York', zone: 'America/New_York' },
  { label: 'London', zone: 'Europe/London' },
  { label: 'Tokyo', zone: 'Asia/Tokyo' },
];

export default {
  id: 'clock',
  name: 'Clock',
  icon: 'clock',
  color: '#38bdf8',
  description: 'Time, analog and around the world',
  optional: true,
  singleton: true,
  width: 390,
  height: 500,
  minWidth: 320,
  minHeight: 400,

  mount(win) {
    const digital = h('div', { class: 'clock-digital' }, '--:--');
    const date = h('div', { class: 'clock-date' }, '');
    const worldHost = h('div', { class: 'clock-world' });

    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', 'clock-face');
    svg.setAttribute('aria-label', 'Analog clock');
    svg.innerHTML = `<circle cx="100" cy="100" r="94" class="cf-ring"/>
      <circle cx="100" cy="100" r="3.5" class="cf-center"/>`;
    const ticks = document.createElementNS(NS, 'g');
    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 * Math.PI) / 180;
      const major = i % 5 === 0;
      const r1 = major ? 82 : 87;
      const r2 = 90;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(100 + Math.sin(angle) * r1));
      line.setAttribute('y1', String(100 - Math.cos(angle) * r1));
      line.setAttribute('x2', String(100 + Math.sin(angle) * r2));
      line.setAttribute('y2', String(100 - Math.cos(angle) * r2));
      line.setAttribute('class', major ? 'cf-tick major' : 'cf-tick');
      ticks.append(line);
    }
    svg.append(ticks);
    const mkHand = (cls, len) => {
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', '100');
      line.setAttribute('y1', '100');
      line.setAttribute('x2', '100');
      line.setAttribute('y2', String(100 - len));
      line.setAttribute('class', cls);
      svg.append(line);
      return line;
    };
    const hourHand = mkHand('cf-hand hour', 52);
    const minuteHand = mkHand('cf-hand minute', 73);
    const secondHand = mkHand('cf-hand second', 84);

    const worldRows = ZONES.map((z) => {
      const time = h('span', { class: 'cw-time' }, '--:--');
      const row = h('div', { class: 'clock-world-row' },
        h('span', { class: 'cw-name' }, z.label),
        time,
        h('span', { class: 'cw-zone' }, z.zone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'local')
      );
      worldHost.append(row);
      return { ...z, time };
    });

    const root = h('div', { class: 'app clock-app' },
      h('div', { class: 'clock-main' },
        h('div', { class: 'clock-face-wrap' }, svg),
        digital, date
      ),
      h('div', { class: 'clock-world-wrap' },
        h('div', { class: 'clock-section-label' }, 'Around the world'),
        worldHost
      )
    );
    win.body.append(root);

    const update = () => {
      const now = new Date();
      digital.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      date.textContent = dateString(now, false) + ` · ${Intl.DateTimeFormat().resolvedOptions().timeZone || ''}`;
      const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
      const minutes = now.getMinutes() + seconds / 60;
      const hours = (now.getHours() % 12) + minutes / 60;
      const setHand = (el, angle) => {
        const rad = (angle * Math.PI) / 180;
        const len = el === hourHand ? 52 : el === minuteHand ? 73 : 84;
        el.setAttribute('x2', String(100 + Math.sin(rad) * len));
        el.setAttribute('y2', String(100 - Math.cos(rad) * len));
      };
      setHand(hourHand, hours * 30);
      setHand(minuteHand, minutes * 6);
      setHand(secondHand, seconds * 6);
      for (const row of worldRows) {
        row.time.textContent = new Intl.DateTimeFormat([], {
          timeZone: row.zone, hour: '2-digit', minute: '2-digit', hour12: false,
        }).format(now);
      }
    };
    update();
    const timer = setInterval(update, 1000);
    win.el.addEventListener('mintss-close', () => clearInterval(timer));
    win.setTitle('Clock');
  },
};
