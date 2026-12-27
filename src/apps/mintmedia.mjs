/* MintSS OS 3.0 · MintMedia (images, GIFs, video, music) */
import { h, iconEl } from '../os/ui.mjs';
import { mediaKind } from '../os/media.mjs';

export default {
  id: 'mintmedia',
  name: 'MintMedia',
  icon: 'image',
  color: '#fb7185',
  description: 'View images, GIFs, videos and music',
  singleton: false,
  width: 880,
  height: 620,
  minWidth: 480,
  minHeight: 360,

  mount(win, os, options = {}) {
    let current = options.path && mediaKind(options.path) ? os.fs.normalize(options.path) : null;
    let currentUrl = null;
    let galleryUrls = [];

    const titleEl = h('span', { class: 'media-title' }, '');
    const pathEl = h('span', { class: 'muted media-path' }, '');
    const stage = h('div', { class: 'media-stage' });

    const revoke = () => {
      if (currentUrl) { URL.revokeObjectURL(currentUrl); currentUrl = null; }
      for (const url of galleryUrls) URL.revokeObjectURL(url);
      galleryUrls = [];
    };
    win.onClose(revoke);

    const mediaList = () => os.media.listMedia();

    const renderGallery = () => {
      revoke();
      current = null;
      titleEl.textContent = 'Gallery';
      pathEl.textContent = '';
      stage.replaceChildren();
      const items = mediaList();
      if (!items.length) {
        stage.append(h('div', { class: 'empty-state' },
          iconEl('image', 40),
          h('strong', {}, 'No media yet'),
          h('span', {}, 'Import photos, GIFs, MP4s or MP3s from your computer in Files (Import button or drag & drop).')));
        return;
      }
      const grid = h('div', { class: 'media-gallery' });
      for (const path of items) {
        const kind = mediaKind(path);
        const name = path.split('/').pop();
        let thumb = null;
        if (kind === 'image') {
          try {
            const url = os.media.urlFor(path);
            galleryUrls.push(url);
            thumb = h('img', { class: 'media-thumb', src: url, alt: name });
          } catch (e) { thumb = null; }
        }
        if (!thumb) thumb = iconEl(kind === 'video' ? 'play' : kind === 'audio' ? 'music' : 'image', 30);
        grid.append(h('button', {
          class: 'media-gallery-item', type: 'button', title: path,
          onclick: () => { current = path; renderViewer(); },
        },
          h('span', { class: 'media-gallery-icon' }, thumb),
          h('span', { class: 'media-gallery-name' }, name),
          h('span', { class: 'muted media-gallery-path' }, path)));
      }
      stage.append(grid);
    };

    const renderViewer = () => {
      revoke();
      const kind = mediaKind(current);
      const name = current.split('/').pop();
      titleEl.textContent = name;
      pathEl.textContent = current;
      stage.replaceChildren();
      try {
        currentUrl = os.media.urlFor(current);
        if (kind === 'image') {
          stage.append(h('img', { class: 'media-img', src: currentUrl, alt: name }));
        } else if (kind === 'video') {
          stage.append(h('video', { class: 'media-video', src: currentUrl, controls: true, preload: 'metadata' }));
        } else if (kind === 'audio') {
          stage.append(h('div', { class: 'media-audio' },
            iconEl('music', 52),
            h('div', { class: 'media-audio-name' }, name),
            h('audio', { src: currentUrl, controls: true, preload: 'metadata' })));
        } else {
          stage.append(h('div', { class: 'empty-state' },
            iconEl('file', 36),
            h('strong', {}, 'Not a media file'),
            h('span', {}, current)));
        }
      } catch (e) {
        stage.append(h('div', { class: 'empty-state' },
          iconEl('alert', 36),
          h('strong', {}, 'Could not open this media file'),
          h('span', {}, e.message)));
      }
    };

    const step = (dir) => {
      const list = mediaList();
      if (!list.length) return;
      let i = list.indexOf(current);
      if (i < 0) i = 0;
      current = list[(i + dir + list.length) % list.length];
      renderViewer();
    };

    const galleryBtn = h('button', {
      class: 'btn', type: 'button',
      onclick: renderGallery,
    }, iconEl('grid', 13), 'Gallery');
    const prevBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Previous media', title: 'Previous',
      onclick: () => { if (current) step(-1); else renderGallery(); },
    }, iconEl('arrow-left', 14));
    const nextBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Next media', title: 'Next',
      onclick: () => { if (current) step(1); else renderGallery(); },
    }, iconEl('arrow-right', 14));
    const downloadBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Download file', title: 'Download to your computer',
      onclick: () => {
        if (!current) return;
        try { os.fileApi.downloadFile(current); } catch (e) {
          os.notify({ title: 'Could not download', message: e.message, icon: 'alert' });
        }
      },
    }, iconEl('download', 14));

    const root = h('div', { class: 'app mintmedia-app' },
      h('div', { class: 'app-toolbar' },
        galleryBtn, prevBtn, nextBtn,
        h('span', { class: 'toolbar-sep' }),
        titleEl,
        h('span', { class: 'grow' }),
        pathEl,
        downloadBtn
      ),
      stage
    );
    win.body.append(root);

    if (current) renderViewer();
    else renderGallery();
  },
};
