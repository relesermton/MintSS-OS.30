/* MintSS OS 3.0 · Calendar app with per-day events */
import { h, iconEl } from '../os/ui.mjs';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export default {
  id: 'calendar',
  name: 'Calendar',
  icon: 'calendar',
  color: '#38bdf8',
  description: 'Calendar with events',
  singleton: true,
  width: 840,
  height: 600,
  minWidth: 540,
  minHeight: 420,

  mount(win, os) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let selected = new Date(today);

    let events = {};
    try {
      const stored = os.storage.get('calendar.events.v1');
      if (stored && typeof stored === 'object') events = stored;
    } catch (e) { /* fresh calendar */ }
    const persist = () => {
      try { os.storage.set('calendar.events.v1', events); } catch (e) { /* ignore */ }
    };

    const titleEl = h('h2', { class: 'cal-title' }, '');
    const grid = h('div', { class: 'cal-grid' });
    const sideDate = h('h3', {}, '');
    const eventsHost = h('div', { class: 'cal-events' });
    const upcomingHost = h('div', { class: 'cal-events' });
    const eventInput = h('input', {
      class: 'field', type: 'text', placeholder: 'New event title…', 'aria-label': 'New event title',
    });

    const renderSide = () => {
      const key = keyOf(selected);
      sideDate.textContent = selected.toLocaleDateString([], {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
      });
      eventsHost.replaceChildren();
      const dayEvents = events[key] || [];
      if (!dayEvents.length) {
        eventsHost.append(h('div', { class: 'muted' }, 'No events — add one below.'));
      }
      dayEvents.forEach((ev, idx) => {
        const del = h('button', {
          class: 'icon-btn', type: 'button',
          'aria-label': `Delete ${ev.title}`, title: 'Delete event',
          onclick: () => {
            events[key].splice(idx, 1);
            if (!events[key].length) delete events[key];
            persist();
            render();
          },
        }, iconEl('trash', 12));
        eventsHost.append(h('div', { class: 'cal-event' }, h('span', {}, ev.title), del));
      });

      upcomingHost.replaceChildren();
      const all = [];
      for (const [k, list] of Object.entries(events)) {
        for (const ev of list) if (k >= keyOf(today)) all.push({ k, ev });
      }
      all.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
      if (!all.length) {
        upcomingHost.append(h('div', { class: 'muted' }, 'Nothing upcoming.'));
      }
      for (const { k, ev } of all.slice(0, 5)) {
        const d = new Date(`${k}T00:00:00`);
        upcomingHost.append(h('button', {
          class: 'cal-event', type: 'button', style: 'text-align:left;width:100%',
          onclick: () => { selected = d; viewYear = d.getFullYear(); viewMonth = d.getMonth(); render(); },
        }, h('span', {}, `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} — ${ev.title}`)));
      }
    };

    const render = () => {
      titleEl.textContent = new Date(viewYear, viewMonth, 1)
        .toLocaleDateString([], { month: 'long', year: 'numeric' });
      grid.replaceChildren();
      for (const day of WEEKDAYS) grid.append(h('div', { class: 'cal-dow' }, day));
      const offset = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const prevDays = new Date(viewYear, viewMonth, 0).getDate();
      for (let i = 0; i < 42; i++) {
        const dayNum = i - offset + 1;
        let cellDate;
        let out = false;
        if (dayNum < 1) { cellDate = new Date(viewYear, viewMonth - 1, prevDays + dayNum); out = true; }
        else if (dayNum > daysInMonth) { cellDate = new Date(viewYear, viewMonth + 1, dayNum - daysInMonth); out = true; }
        else cellDate = new Date(viewYear, viewMonth, dayNum);
        const key = keyOf(cellDate);
        const dayEvents = events[key] || [];
        const cell = h('button', {
          class: `cal-cell${out ? ' out' : ''}${key === keyOf(today) ? ' today' : ''}${key === keyOf(selected) ? ' selected' : ''}`,
          type: 'button',
          title: cellDate.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }),
          onclick: () => {
            selected = cellDate;
            if (out) { viewYear = cellDate.getFullYear(); viewMonth = cellDate.getMonth(); }
            render();
          },
        }, String(cellDate.getDate()));
        if (dayEvents.length) {
          const dots = h('span', { class: 'cal-dots' });
          for (const ev of dayEvents.slice(0, 3)) dots.append(h('span', { class: 'cal-dot' }));
          cell.append(dots);
        }
        grid.append(cell);
      }
      renderSide();
    };

    const addEvent = () => {
      const title = eventInput.value.trim();
      if (!title) return;
      const key = keyOf(selected);
      if (!events[key]) events[key] = [];
      events[key].push({ id: Date.now().toString(36), title, createdAt: Date.now() });
      eventInput.value = '';
      persist();
      render();
      eventInput.focus();
    };
    eventInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addEvent(); }
    });

    const prevBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Previous month', title: 'Previous month',
      onclick: () => { viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } render(); },
    }, iconEl('arrow-left', 14));
    const nextBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Next month', title: 'Next month',
      onclick: () => { viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } render(); },
    }, iconEl('arrow-right', 14));
    const todayBtn = h('button', {
      class: 'btn', type: 'button',
      onclick: () => { viewYear = today.getFullYear(); viewMonth = today.getMonth(); selected = new Date(today); render(); },
    }, 'Today');

    const root = h('div', { class: 'app calendar-app' },
      h('div', { class: 'app-toolbar' },
        prevBtn, nextBtn, todayBtn,
        h('span', { class: 'toolbar-sep' }),
        titleEl,
        h('span', { class: 'grow' }),
        h('span', { class: 'pill accent' }, iconEl('calendar', 13), 'Calendar')),
      h('div', { class: 'cal-body' },
        grid,
        h('div', { class: 'cal-side' },
          h('section', { class: 'cal-panel' },
            sideDate,
            eventsHost,
            h('div', { class: 'cal-add-row' },
              eventInput,
              h('button', { class: 'btn primary', type: 'button', onclick: addEvent }, iconEl('plus', 13), 'Add'))),
          h('section', { class: 'cal-panel' },
            h('h3', {}, 'Upcoming'),
            upcomingHost))));
    win.body.append(root);
    render();
  },
};
