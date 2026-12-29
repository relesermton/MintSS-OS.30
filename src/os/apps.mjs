/* MintSS OS 3.0 · app registry */

import welcome from '../apps/welcome.mjs';
import files from '../apps/files.mjs';
import terminal from '../apps/terminal.mjs';
import editor from '../apps/editor.mjs';
import browser from '../apps/browser.mjs';
import paint from '../apps/paint.mjs';
import snake from '../apps/snake.mjs';
import calculator from '../apps/calculator.mjs';
import settings from '../apps/settings.mjs';
import mintjs from '../apps/mintjs.mjs';
import mintwasm from '../apps/mintwasm.mjs';
import plusone from '../apps/plusone.mjs';
import clock from '../apps/clock.mjs';
import mintfont from '../apps/mintfont.mjs';
import mintm from '../apps/mintm.mjs';
import mintgl from '../apps/mintgl.mjs';
import store from '../apps/store.mjs';
import mintsearch from '../apps/mintsearch.mjs';
import minttaskmanager from '../apps/minttaskmanager.mjs';
import mintwhiteboard from '../apps/mintwhiteboard.mjs';
import mintwifi from '../apps/mintwifi.mjs';
import mintinfo from '../apps/mintinfo.mjs';
import mintupdate from '../apps/mintupdate.mjs';
import mintcachehandler from '../apps/mintcachehandler.mjs';
import mintfpshandler from '../apps/mintfpshandler.mjs';
import mintfpsbooster from '../apps/mintfpsbooster.mjs';
import mintsupabase from '../apps/mintsupabase.mjs';
import minte2b from '../apps/minte2b.mjs';
import mintregister from '../apps/mintregister.mjs';
import mintappm from '../apps/mintappm.mjs';
import devlopermintssstore from '../apps/devlopermintssstore.mjs';
import appzrunner from '../apps/appzrunner.mjs';
import mintmedia from '../apps/mintmedia.mjs';
import mintarchive from '../apps/mintarchive.mjs';
import mintpartition from '../apps/mintpartition.mjs';
import mintextrasfeature from '../apps/mintextrasfeature.mjs';
import mintappmanager from '../apps/mintappmanager.mjs';
import mintpowershell from '../apps/mintpowershell.mjs';
import mintdevicemanager from '../apps/mintdevicemanager.mjs';
import calendar from '../apps/calendar.mjs';
import photos from '../apps/photos.mjs';
import trash from '../apps/trash.mjs';
import assistant from '../apps/assistant.mjs';
import mintconracr from '../apps/mintconracr.mjs';
import mintcamera from '../apps/mintcamera.mjs';
import mintstocks from '../apps/mintstocks.mjs';
import mintweather from '../apps/mintweather.mjs';
import mintmusic from '../apps/mintmusic.mjs';
import mintappmstudio from '../apps/mintappmstudio.mjs';
import { BUNDLE_APPS } from '../apps/bundle-apps.mjs';

export const APPS = [
  welcome,
  files,
  terminal,
  editor,
  browser,
  paint,
  snake,
  calculator,
  mintjs,
  mintwasm,
  mintgl,
  plusone,
  store,
  clock,
  mintfont,
  mintm,
  settings,
  mintsearch,
  minttaskmanager,
  mintwhiteboard,
  mintwifi,
  mintinfo,
  mintupdate,
  mintcachehandler,
  mintfpshandler,
  mintfpsbooster,
  mintsupabase,
  minte2b,
  mintregister,
  mintappm,
  devlopermintssstore,
  appzrunner,
  mintmedia,
  mintarchive,
  mintpartition,
  mintextrasfeature,
  mintappmanager,
  mintpowershell,
  mintdevicemanager,
  calendar,
  photos,
  trash,
  assistant,
  mintconracr,
  mintcamera,
  mintstocks,
  mintweather,
  mintmusic,
  mintappmstudio,
  ...BUNDLE_APPS,
];

export const APP_MAP = Object.fromEntries(APPS.map((app) => [app.id, app]));

export const DOCK_APPS = ['files', 'terminal', 'editor', 'browser', 'paint', 'snake', 'calculator', 'plusone', 'store', 'settings'];

export function getApp(id) {
  return APP_MAP[id] || null;
}
