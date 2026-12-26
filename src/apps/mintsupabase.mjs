/* MintSS OS 3.0 · MintSupabase */
import { h, iconEl } from '../os/ui.mjs';

export default {
  id: 'mintsupabase',
  name: 'MintSupabase',
  icon: 'database',
  color: '#3ecf8e',
  description: 'Connect MintSS to Supabase (URL + anon key)',
  singleton: true,
  width: 680, height: 520, minWidth: 440, minHeight: 340,
  mount(win, os) {
    const urlInput = h('input', { class: 'field', type: 'text', placeholder: 'https://xxxx.supabase.co', value: os.storage.get('supabase.url') || '' });
    const keyInput = h('input', { class: 'field', type: 'password', placeholder: 'anon/public key', value: os.storage.get('supabase.key') || '' });
    const status = h('div', { class: 'mu-status muted' }, 'Not connected.');
    const out = h('pre', { class: 'log-box', style: 'margin:0 18px 18px; min-height:120px;' }, '');

    const save = () => {
      os.storage.set('supabase.url', urlInput.value.trim());
      os.storage.set('supabase.key', keyInput.value.trim());
      status.textContent = 'Saved.';
    };

    const test = async () => {
      const url = urlInput.value.trim().replace(/\/$/, '');
      const key = keyInput.value.trim();
      if (!url || !key) { status.textContent = 'Enter URL and anon key first.'; return; }
      save();
      status.textContent = 'Testing connection…';
      out.textContent = '';
      try {
        // simple health check via REST endpoint
        const res = await fetch(url + '/rest/v1/', { headers: { apikey: key, Authorization: 'Bearer ' + key } });
        const text = await res.text();
        out.textContent = 'HTTP ' + res.status + '\n' + text.slice(0, 2000);
        status.textContent = res.ok ? 'Connected (REST reachable).' : 'Reached server, but got HTTP ' + res.status + '.';
      } catch (e) {
        out.textContent = String(e && e.message || e);
        status.textContent = 'Connection failed (check URL/key/CORS).';
      }
    };

    win.body.append(h('div', { class: 'app ph-real-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('database', 13), 'MintSupabase'),
        h('button', { class: 'btn', type: 'button', onclick: save }, iconEl('save', 13), 'Save'),
        h('button', { class: 'btn primary', type: 'button', onclick: test }, iconEl('refresh', 13), 'Test connection'),
        h('span', { class: 'grow' }), status
      ),
      h('div', { class: 'mw-hero' }, iconEl('database', 28), h('div', {}, h('h2', {}, 'Supabase'), h('p', { class: 'muted' }, 'Store your Supabase project URL and anon key locally. Password sync uses table `mintss_settings` (columns: key text primary key, value text).'))),
      h('div', { style: 'padding:0 18px; display:flex; flex-direction:column; gap:10px;' },
        h('label', { class: 'setting-label' }, 'Project URL'),
        urlInput,
        h('label', { class: 'setting-label' }, 'Anon key'),
        keyInput
      ),
      out
    ));
  }
};
