/* ═══════════════════════════════════════════════════════════════
   MintSS OS 3.0 · minttree.mjs
   MintTree: recursive file tree explorer over MintFS.
   ═══════════════════════════════════════════════════════════════ */

const joinPath = (dir, name) => (dir === '/' ? `/${name}` : `${dir}/${name}`);

export class MintTree {
  constructor(fs) {
    this.fs = fs;
  }

  children(dirPath = '/') {
    return this.fs.list(dirPath);
  }

  walk(dirPath = '/') {
    const out = [];
    for (const kid of this.children(dirPath)) {
      const path = joinPath(dirPath, kid.name);
      out.push({ path, name: kid.name, type: kid.type });
      if (kid.type === 'dir') out.push(...this.walk(path));
    }
    return out;
  }

  stats() {
    const nodes = this.walk();
    return {
      files: nodes.filter((n) => n.type === 'file').length,
      dirs: nodes.filter((n) => n.type === 'dir').length,
      total: nodes.length,
    };
  }

  paths() {
    return this.walk().filter((n) => n.type === 'file').map((n) => n.path);
  }
}
