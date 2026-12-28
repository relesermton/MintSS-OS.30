/* MintSS OS 3.0 · Assistant (ask how to use this OS) */
import { h, iconEl } from '../os/ui.mjs';

const RULES = [
  {
    keys: ['trash', 'recycle', 'restore deleted', 'undo delete'],
    answer: 'Deleted files go to the Trash Can first (on your desktop and in Files you can also open it from the right-click menu).\n\n• Restore: Trash Can → Restore (puts the file back where it was)\n• Delete for good: Trash Can → Delete, or Empty Trash\n• DOS DEL also sends files to Trash.',
  },
  {
    keys: ['uninstall', 'remove app', 'delete app'],
    answer: 'To uninstall an app:\n\n• .appm / published apps: Mint Store → trash icon on the app card, or DevloperMintSStore → Uninstall, or MintAppManager → Uninstall\n• Optional extras (Clock, MintGL Lab…): Mint Store trash icon\n• Terminal: appm uninstall <id-or-name>\n\nBuilt-in apps (Files, Settings, Terminal…) cannot be uninstalled.',
  },
  {
    keys: ['password', 'sign in', 'log in', 'login', 'lock', 'forgot'],
    answer: 'Set a sign-in password: Settings → Privacy → Change in Register → type it → Save to Register.\n\nForgot it? On the lock screen click "Forgot password?" to remove it and sign in.\n\nNo password set? Sign-in is open — just click Sign in. New users get the default username "Mint User".\n\nTip: click the Kernel version 3× in Settings → About to enable Developer mode.',
  },
  {
    question: 'How do I use MS-DOS?',
    keys: ['dos', 'f1', 'command prompt'],
    answer: 'Press F1 during boot, on the lock screen, or on the desktop to toggle MS-DOS mode.\n\nCommands: DIR, CD, TREE, TYPE, MD, RD, DEL, REN, COPY, VER, DATE, TIME, MEM, CLS, HELP.\nType EXIT (or press F1 again) to return to MintSS.',
  },
  {
    keys: ['appm', 'install app', 'publish'],
    answer: 'MintSS apps come in packages:\n\n• .appm — installable app: double-click in Files, or use MintAppm / DevloperMintSStore. Installed apps appear in Mint Store.\n• .appz — portable app: double-click to run directly, no install.\n• Publish your own: DevloperMintSStore (needs Appm Runner + MinZip) — it installs the app, writes /Home/Apps/<id>.appm and downloads a .zip.\n\nUpdate an installed app with appm update <path> in the terminal.',
  },
  {
    keys: ['appz', 'portable', 'without install', 'without appm'],
    answer: 'A .appz is a portable executable app: double-click it in Files (or appz run <path> in the terminal) and it runs immediately — nothing is installed and it does not appear in Mint Store.\n\nPublishers can export .appz files from DevloperMintSStore ("Export .appz" on a published app).',
  },
  {
    keys: ['zip', 'rar', 'tar', 'archive', 'extract'],
    answer: 'Double-click any .zip, .tar, .tar.gz, .tgz or .gz file to open it in Archive Viewer.\n\n• Extract & open: extracts one file into Downloads/<archive>/ and opens it\n• Extract all: unpacks everything\n• RAR files show a contents listing (extraction is not possible in browsers — convert to ZIP/TAR.GZ)\n\nTry the samples in Downloads: sample.zip and sample.tar.gz.',
  },
  {
    keys: ['import', 'upload', 'download', 'from my computer', 'to my computer'],
    answer: 'Move files between your computer and MintSS:\n\n• Import: Files → Import button, or drag & drop files onto a Files window\n• Download: right-click a file in Files → Download (or select it and use the toolbar download button)\n• Developers: window.mintss.fileApi.importFiles(files, dir) and .downloadFile(path)',
  },
  {
    keys: ['photo', 'image', 'picture', 'gif', 'video', 'mp4', 'mp3', 'music', 'media'],
    answer: 'Open the Photos app for every image (PNG, JPG, GIF, SVG, WebP…): gallery, slideshow and downloads.\n\nDouble-clicking media in Files opens Photos (images) or MintMedia (video/audio). Import your own photos, MP4s and MP3s with the Files Import button, then double-click to play.\n\nSamples are in Pictures (mint-logo.png, spin.gif, poster.svg) and Videos (clip.mp4).',
  },
  {
    keys: ['calendar', 'event', 'meeting', 'reminder'],
    answer: 'Open the Calendar app: use ‹ › to change months or Today to jump back.\n\nClick a day, type the event title, press Add (or Enter). Events show as dots on the calendar and in the Upcoming list — click trash on an event to delete it. Events are saved in your browser.',
  },
  {
    keys: ['notif', 'bell'],
    answer: 'The bell in the top bar is the notification center.\n\nEvery system notification also lands there: the badge shows the unread count, opening the panel marks them read, × dismisses one, Clear all empties the list. History persists across reloads (last 50).',
  },
  {
    keys: ['partition', 'disk', 'volume', 'storage'],
    answer: 'Right-click the Start button → MintPartition.\n\nBuilt-in partitions (Home, System, OS files) are protected. You can create custom partitions (real folders on MintFS), check their usage, open them in Files, and delete custom ones.',
  },
  {
    keys: ['powershell', 'shell', 'terminal', 'command'],
    answer: 'You have three shells:\n\n• MintShell (Terminal app): ls/cd/cat + extras, core, vm, appm, tools-expansion…\n• MintPowerShell: right-click Start → MintPowerShell; cmdlets like Get-ChildItem, Get-Content, Get-Process, Get-Service, Stop-Process\n• MS-DOS: press F1 (DIR, CD, TYPE, TREE, EXIT…)\n\nTip: in MintShell try "tools-expansion enable" for variables like Name = ExampleApp and $app expansion.',
  },
  {
    keys: ['device', 'hardware', 'gpu', 'battery', 'driver'],
    answer: 'Right-click the Start button → MintDevice Manager.\n\nIt shows Display, GPU/Renderer, Battery, CPU/Memory, Network, Storage, Audio and Input from your browser, and lists MintInit service drivers — non-critical ones can be restarted from there.',
  },
  {
    question: 'How do I install/uninstall extras?',
    keys: ['extra', 'mint+1', 'plusone', 'optional'],
    answer: 'Optional apps (Clock, MintGL Lab, MintJS/WASM labs…) live in Mint+1 and Mint Store.\n\n• Install: Mint Store → Install, or Mint+1 → Install\n• Uninstall: Mint Store trash icon, or MintAppManager → Uninstall\n• Terminal: extras install/remove <id>\n\nBuilt-in apps cannot be uninstalled.',
  },
  {
    keys: ['github', 'pages', 'deploy', 'update the os', 'publish online'],
    answer: 'MintSS is published at https://relesermton.github.io/MintSS-OS.30/\n\nEvery change made here is committed and pushed to the GitHub repo (relesermton/MintSS-OS.30), then GitHub Pages rebuilds in about a minute. Just say "update in github" and I will push the latest version.',
  },
  {
    keys: ['username', 'display name', 'new user', 'default user'],
    answer: 'New users start with the default username "Mint User" and no password (open sign-in).\n\nChange your name in Settings → Desktop → Display name. Leave it empty and it resets to Mint User. Set a password in Settings → Privacy → Change in Register.',
  },
  {
    keys: ['right click', 'context menu', 'copy paste', 'new folder'],
    answer: 'Right-clicking gives you file actions:\n\n• Desktop: New folder, New file, Paste, Trash Can, Open Terminal…\n• Files (on an item): Open, Download, Copy, Cut, Paste, Rename, Duplicate, Delete (to Trash)\n• Files (empty space): New folder/file, Paste, Import from computer, Trash Can\n• Start button: MintPartition, MintExtarasfeature, MintAppManager, MintPowerShell, MintDevice Manager',
  },
  {
    keys: ['hello', 'hi', 'hey'],
    answer: 'Hello! Ask me how anything works — for example "how do I uninstall an app?", "how to set a password?", "what is F1 for?", or "how do I import files?".',
  },
];

const FALLBACK = 'I can help with that — try asking about:\n• Trash Can and restoring deleted files\n• Uninstalling apps\n• Passwords and sign-in\n• MS-DOS mode (F1)\n• Installing .appm apps or running .appz apps\n• ZIP / RAR / TAR.GZ archives\n• Importing and downloading files\n• Photos, videos and music\n• Calendar events\n• The notification bell\n• Partitions, devices and PowerShell (right-click Start)';

function answerFor(question) {
  const q = String(question || '').toLowerCase();
  for (const rule of RULES) {
    if (rule.keys.some((k) => q.includes(k))) return rule.answer;
  }
  return FALLBACK;
}

export default {
  id: 'assistant',
  name: 'Assistant',
  icon: 'sparkles',
  color: '#34d399',
  description: 'Ask how to use MintSS OS',
  singleton: true,
  width: 620,
  height: 560,
  minWidth: 420,
  minHeight: 360,

  mount(win, os) {
    const messagesEl = h('div', { class: 'assistant-messages' });
    const input = h('input', {
      class: 'field', type: 'text', placeholder: 'Ask how to use MintSS…',
      'aria-label': 'Ask the assistant', autocomplete: 'off',
    });

    const addMessage = (text, who) => {
      const row = h('div', { class: `assistant-msg ${who}` },
        h('span', { class: 'assistant-avatar' }, iconEl(who === 'user' ? 'user' : 'sparkles', 15)),
        h('div', { class: 'assistant-bubble' }, String(text)));
      messagesEl.append(row);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    const ask = (question) => {
      const text = String(question || '').trim();
      if (!text) return;
      addMessage(text, 'user');
      addMessage(answerFor(text), 'assistant');
    };

    const form = h('form', { class: 'assistant-form' },
      input,
      h('button', { class: 'btn primary', type: 'submit' }, iconEl('external', 13), 'Ask'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      ask(input.value);
      input.value = '';
      input.focus();
    });

    const chips = h('div', { class: 'assistant-chips' },
      ['How do I uninstall an app?', 'Trash Can help', 'Set a password', 'What is F1 / MS-DOS?',
        'Install a .appm app', 'Import files from my computer', 'Photos and videos']
        .map((label) => h('button', {
          class: 'pill assistant-chip', type: 'button',
          onclick: () => ask(label),
        }, label)));

    const root = h('div', { class: 'app assistant-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('sparkles', 13), 'Assistant'),
        h('span', { class: 'muted' }, 'Ask how to use this OS'),
        h('span', { class: 'grow' }),
        h('button', {
          class: 'btn', type: 'button',
          onclick: () => os.openApp('welcome'),
        }, iconEl('home', 13), 'Welcome')),
      messagesEl,
      chips,
      form);
    win.body.append(root);

    addMessage('Hi! I’m your MintSS Assistant. Ask me how anything works — or tap a suggestion below.', 'assistant');
    input.focus();
  },
};
