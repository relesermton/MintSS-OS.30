/* MintSS OS 3.0 · Photos (browse all images in MintFS) */
import { h, iconEl } from '../os/ui.mjs';
import { mediaKind } from '../os/media.mjs';

export default {
  id: 'photos',
  name: 'Photos',
  icon: 'image',
  color: '#fb7185',
  description: 'Browse all your photos and images',
  singleton: false,
  width: 880,
  height: 620,
  minWidth: 480,
  minHeight: 360,

  mount(win, os, options = {}) {
    let current = options.path && mediaKind(options.path) === 'image'
      ? os.fs.normalize(options.path)
      : null;
    let currentUrl = null;
    let galleryUrls = [];
    let slideshowTimer = null;
    let playing = false;

    const titleEl = h('span', { class: 'media-title' }, '');
    const pathEl = h('span', { class: 'muted media-path' }, '');
    const stage = h('div', { class: 'media-stage' });
    const playBtn = h('button', { class: 'btn', type: 'button' }, iconEl('play', 13), 'Slideshow');

    const revoke = () => {
      if (currentUrl) { URL.revokeObjectURL(currentUrl); currentUrl = null; }
      for (const url of galleryUrls) URL.revokeObjectURL(url);
      galleryUrls = [];
    };
    const stopSlideshow = () => {
      if (slideshowTimer) { clearInterval(slideshowTimer); slideshowTimer = null; }
      playing = false;
      playBtn.replaceChildren(iconEl('play', 13), 'Slideshow');
    };
    win.onClose(() => { revoke(); stopSlideshow(); });

    const images = () => os.media.listMedia().filter((p) => mediaKind(p) === 'image');

    const renderGallery = () => {
      stopSlideshow();
      revoke();
      current = null;
      titleEl.textContent = 'Photos';
      pathEl.textContent = '';
      stage.replaceChildren();
      const items = images();
      if (!items.length) {
        stage.append(h('div', { class: 'empty-state' },
          iconEl('image', 40),
          h('strong', {}, 'No photos yet'),
          h('span', {}, 'Import images from your computer in Files (Import button or drag & drop).')));
        return;
      }
      const grid = h('div', { class: 'media-gallery' });
      for (const path of items) {
        const name = path.split('/').pop();
        let thumb = null;
        try {
          const url = os.media.urlFor(path);
          galleryUrls.push(url);
          thumb = h('img', { class: 'media-thumb', src: url, alt: name });
        } catch (e) { thumb = null; }
        grid.append(h('button', {
          class: 'media-gallery-item', type: 'button', title: path,
          onclick: () => { current = path; renderViewer(); },
        },
          h('span', { class: 'media-gallery-icon' }, thumb || iconEl('image', 30)),
          h('span', { class: 'media-gallery-name' }, name),
          h('span', { class: 'muted media-gallery-path' }, path)));
      }
      stage.append(grid);
    };

    const renderViewer = () => {
      revoke();
      const name = current.split('/').pop();
      titleEl.textContent = name;
      pathEl.textContent = current;
      stage.replaceChildren();
      try {
        currentUrl = os.media.urlFor(current);
        stage.append(h('img', { class: 'media-img', src: currentUrl, alt: name }));
      } catch (e) {
        stage.append(h('div', { class: 'empty-state' },
          iconEl('alert', 36),
          h('strong', {}, 'Could not open this photo'),
          h('span', {}, e.message)));
      }
    };

    const step = (dir) => {
      const list = images();
      if (!list.length) return;
      let i = list.indexOf(current);
      if (i < 0) i = 0;
      current = list[(i + dir + list.length) % list.length];
      renderViewer();
    };

    const galleryBtn = h('button', {
      class: 'btn', type: 'button', onclick: renderGallery,
    }, iconEl('grid', 13), 'Gallery');
    const prevBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Previous photo', title: 'Previous photo',
      onclick: () => { if (current) step(-1); else renderGallery(); },
    }, iconEl('arrow-left', 14));
    const nextBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Next photo', title: 'Next photo',
      onclick: () => { if (current) step(1); else renderGallery(); },
    }, iconEl('arrow-right', 14));
    playBtn.addEventListener('click', () => {
      if (playing) { stopSlideshow(); return; }
      if (!current) {
        const list = images();
        if (!list.length) return;
        current = list[0];
        renderViewer();
      }
      playing = true;
      playBtn.replaceChildren(iconEl('pause', 13), 'Pause');
      slideshowTimer = setInterval(() => step(1), 3000);
    });
    const downloadBtn = h('button', {
      class: 'icon-btn', type: 'button', 'aria-label': 'Download photo', title: 'Download to your computer',
      onclick: () => {
        if (!current) return;
        try { os.fileApi.downloadFile(current); } catch (e) {
          os.notify({ title: 'Could not download', message: e.message, icon: 'alert' });
        }
      },
    }, iconEl('download', 14));

    const root = h('div', { class: 'app photos-app' },
      h('div', { class: 'app-toolbar' },
        galleryBtn, prevBtn, nextBtn, playBtn,
        h('span', { class: 'toolbar-sep' }),
        titleEl,
        h('span', { class: 'grow' }),
        pathEl,
        downloadBtn),
      stage);
    win.body.append(root);

    if (current) renderViewer();
    else renderGallery();
  },
};
