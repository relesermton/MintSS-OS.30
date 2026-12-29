/* MintSS OS 3.0 · MintCamera — webcam captures saved to MintFS Pictures */

import { h, iconEl } from '../os/ui.mjs';
import { mediaKind, mimeFor } from '../os/media.mjs';

const PIC_DIR = '/Home/Pictures';

export default {
  id: 'mintcamera',
  name: 'MintCamera',
  icon: 'camera',
  color: '#f472b6',
  description: 'Take photos with your camera, saved to Pictures',
  singleton: true,
  width: 760, height: 560, minWidth: 480, minHeight: 400,

  mount(win, os) {
    const video = h('video', { class: 'mcam-video', autoplay: '', muted: '', playsinline: '' });
    const status = h('span', { class: 'muted' }, 'Camera is off.');
    const gallery = h('div', { class: 'mcam-gallery' });
    const thumbUrls = new Map();
    let stream = null;

    const startBtn = h('button', { class: 'btn primary', type: 'button' }, iconEl('camera', 13), 'Start camera');
    const captureBtn = h('button', { class: 'btn', type: 'button', disabled: '' }, iconEl('save', 13), 'Capture');
    const fileInput = h('input', { class: 'hidden', type: 'file', accept: 'image/*', 'aria-label': 'Photo file' });

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        await video.play().catch(() => {});
        captureBtn.disabled = false;
        startBtn.disabled = true;
        status.textContent = 'Camera on — say cheese.';
      } catch (e) {
        status.textContent = `No camera available (${e.name === 'NotAllowedError' ? 'permission denied' : e.message}). You can import a photo file instead.`;
      }
    }

    function stopCamera() {
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      video.srcObject = null;
      captureBtn.disabled = true;
      startBtn.disabled = false;
      status.textContent = 'Camera is off.';
    }

    async function saveBlob(blob, name) {
      const file = new File([blob], name, { type: blob.type || 'image/jpeg' });
      const saved = await os.fileApi.importFiles([file], PIC_DIR);
      renderGallery();
      os.notify({ title: 'Photo saved', message: saved?.[0] || `${PIC_DIR}/${name}`, icon: 'camera' });
    }

    async function capture() {
      if (!stream || !video.videoWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
      if (blob) await saveBlob(blob, `camera-${new Date().toISOString().replace(/[:.]/g, '-')}.jpg`);
    }

    function renderGallery() {
      gallery.replaceChildren();
      let paths = [];
      try {
        paths = os.media.listMedia().filter((p) => mediaKind(p) === 'image');
      } catch { paths = []; }
      if (!paths.length) {
        gallery.append(h('p', { class: 'muted mcam-empty' }, 'No photos yet — captures and imports land in /Home/Pictures.'));
        return;
      }
      for (const p of paths.slice().reverse()) {
        let url = thumbUrls.get(p);
        if (!url) {
          try {
            const bytes = os.fileApi.fileBytes(p);
            url = URL.createObjectURL(new Blob([bytes], { type: mimeFor(p) || 'image/jpeg' }));
            thumbUrls.set(p, url);
          } catch { continue; }
        }
        const del = h('button', {
          class: 'icon-btn mcam-del', type: 'button', title: 'Delete photo', 'aria-label': 'Delete photo',
          onclick: (e) => {
            e.stopPropagation();
            try {
              os.fs.remove(p);
              URL.revokeObjectURL(url);
              thumbUrls.delete(p);
              renderGallery();
            } catch (err) {
              os.notify({ title: 'Could not delete', message: err.message, icon: 'alert' });
            }
          },
        }, iconEl('trash', 12));
        gallery.append(h('button', {
          class: 'mcam-thumb', type: 'button', title: p,
          onclick: () => os.openFile?.(p),
        },
          h('img', { src: url, alt: p.split('/').pop() }),
          h('span', { class: 'mcam-thumb-name' }, p.split('/').pop()),
          del,
        ));
      }
    }

    startBtn.addEventListener('click', startCamera);
    captureBtn.addEventListener('click', capture);
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      fileInput.value = '';
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        os.notify({ title: 'Not an image', message: 'Choose a PNG, JPG, GIF or WebP file.', icon: 'alert' });
        return;
      }
      await saveBlob(file, file.name);
      status.textContent = 'Photo imported to /Home/Pictures.';
    });

    win.el.addEventListener('mintss-close', () => {
      stopCamera();
      for (const u of thumbUrls.values()) URL.revokeObjectURL(u);
      thumbUrls.clear();
    });

    win.body.append(h('div', { class: 'app mcam-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('camera', 13), 'MintCamera'),
        startBtn, captureBtn,
        h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, iconEl('image', 13), 'Import photo'),
        h('span', { class: 'grow' }), status, fileInput),
      h('div', { class: 'mcam-stage' }, video),
      h('div', { class: 'mcam-gallery-head' }, h('span', {}, 'Pictures'), h('span', { class: 'muted' }, PIC_DIR)),
      gallery,
    ));
    renderGallery();
  },
};
