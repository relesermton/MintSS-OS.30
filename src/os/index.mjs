/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · index.mjs
   MintIndex: a small in-memory index over MintFS and the app
   registry, with token search and simple relevance scoring.
   ═══════════════════════════════════════════════════════════════ */

export class MintIndex {
  constructor(fs, apps = []) {
    this.fs = fs;
    this.apps = apps;
    this.entries = [];
    this.builtAt = 0;
    this.unsubscribe = fs.onChange(() => this.rebuild());
    this.rebuild();
  }

  rebuild() {
    const entries = [];
    const walk = (node, path) => {
      if (node.type === 'dir') {
        for (const child of node.children) walk(child, path === '/' ? `/${child.name}` : `${path}/${child.name}`);
      } else {
        entries.push({
          kind: 'file',
          id: path,
          title: node.name,
          path,
          content: node.content || '',
          description: '',
          modified: node.modified,
        });
      }
    };
    walk(this.fs.root, '/');
    for (const app of this.apps) {
      entries.push({
        kind: 'app',
        id: app.id,
        title: app.name,
        path: `app://${app.id}`,
        content: '',
        description: app.description || '',
      });
    }
    this.entries = entries;
    this.builtAt = Date.now();
    return this.stats();
  }

  search(query, { limit = 20, kind = null } = {}) {
    const tokens = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    const results = [];
    for (const entry of this.entries) {
      if (kind && entry.kind !== kind) continue;
      const title = entry.title.toLowerCase();
      const path = entry.path.toLowerCase();
      const content = (entry.content || '').toLowerCase();
      const description = (entry.description || '').toLowerCase();
      const haystack = `${title} ${path} ${content} ${description}`;
      if (!tokens.every((token) => haystack.includes(token))) continue;
      let score = 0;
      let snippet = '';
      for (const token of tokens) {
        if (title === token) score += 90;
        else if (title.startsWith(token)) score += 60;
        else if (title.includes(token)) score += 35;
        if (path.includes(token)) score += 15;
        if (description.includes(token)) score += 10;
        const at = content.indexOf(token);
        if (at >= 0) {
          score += 8;
          if (!snippet) snippet = makeSnippet(entry.content, at);
        }
      }
      if (entry.kind === 'app') score += 12;
      results.push({
        kind: entry.kind,
        id: entry.id,
        title: entry.title,
        path: entry.path,
        description: entry.description,
        snippet,
        score,
      });
    }
    return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
  }

  stats() {
    const files = this.entries.filter((e) => e.kind === 'file').length;
    const apps = this.entries.filter((e) => e.kind === 'app').length;
    return { entries: this.entries.length, files, apps, builtAt: this.builtAt };
  }

  destroy() { this.unsubscribe?.(); }
}

function makeSnippet(content = '', at = 0) {
  const clean = content.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const pos = Math.max(0, Math.min(clean.length - 1, at));
  const start = Math.max(0, pos - 36);
  const end = Math.min(clean.length, pos + 64);
  return `${start ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
}
