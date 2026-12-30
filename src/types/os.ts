/**
 * MintSS OS 3.0 · public types
 *
 * The runtime is plain ES modules (.mjs) so it runs directly in the
 * browser with no build step. These declarations describe the OS API
 * for editors, TypeScript users and app authors.
 */

export type Theme = 'dark' | 'light';

export type AppId =
  | 'welcome' | 'files' | 'terminal' | 'editor' | 'browser'
  | 'paint' | 'snake' | 'calculator' | 'settings'
  | 'mintjs' | 'mintwasm' | 'plusone' | 'clock' | 'mintfont' | 'mintm'
  | 'mintgl' | 'store';

export interface AppOpenOptions {
  /** Open a file or folder at this path (Files, MintPad, MintShell). */
  path?: string;
  /** Working directory for a new shell. */
  cwd?: string;
  /** Settings tab to show. */
  tab?: 'appearance' | 'desktop' | 'system' | 'about';
  /** Focus an existing instance instead of opening a new one. */
  reuse?: boolean;
  [key: string]: unknown;
}

export interface FSNodeBase {
  name: string;
  created: number;
  modified: number;
}

export interface FSFile extends FSNodeBase {
  type: 'file';
  content: string;
}

export interface FSDirectory extends FSNodeBase {
  type: 'dir';
  children: FSNode[];
}

export type FSNode = FSFile | FSDirectory;

export interface FSChange {
  type: 'write' | 'mkdir' | 'remove' | 'move' | 'copy' | 'touch' | 'reset';
  path: string;
}

export interface VirtualFS {
  root: FSDirectory;
  normalize(path?: string, cwd?: string): string;
  resolve(path?: string, cwd?: string): FSNode | null;
  parentOf(path: string, cwd?: string): FSDirectory | null;
  exists(path: string, cwd?: string): boolean;
  isDir(path: string, cwd?: string): boolean;
  isFile(path: string, cwd?: string): boolean;
  stat(path: string, cwd?: string): FSNode;
  list(path?: string, cwd?: string): FSNode[];
  read(path: string, cwd?: string): string;
  write(path: string, content?: string, cwd?: string): string;
  append(path: string, content?: string, cwd?: string): string;
  touch(path: string, content?: string, cwd?: string): string;
  mkdir(path: string, options?: { recursive?: boolean }, cwd?: string): string;
  remove(path: string, cwd?: string): boolean;
  move(oldPath: string, newPath: string, cwd?: string): string;
  rename(path: string, newName: string, cwd?: string): string;
  copy(oldPath: string, newPath: string, cwd?: string): string;
  usage(): { files: number; dirs: number; bytes: number };
  storageBytes(): number;
  exportJSON(): string;
  importJSON(text: string): void;
  reset(): void;
  onChange(fn: (change: FSChange) => void): () => void;
}

export interface SettingsShape {
  username: string;
  theme: Theme;
  accent: string;
  wallpaper: string;
  displayFont: string;
  cursorTheme: string;
  firstRun: boolean;
  editorWrap: boolean;
  paintColor: string;
  paintSize: number;
  snakeBest: number;
}

export interface SettingsStore {
  get<K extends keyof SettingsShape>(key: K): SettingsShape[K];
  all(): SettingsShape;
  set(patch: Partial<SettingsShape>): void;
  update<K extends keyof SettingsShape>(key: K, value: SettingsShape[K]): void;
  subscribe(fn: (changed: Partial<SettingsShape>, all: SettingsShape) => void): () => void;
  reset(): void;
  apply(): void;
}

export interface WindowInfo {
  id: string;
  appId: string;
  title: string;
  minimized: boolean;
  maximized: boolean;
  focused: boolean;
}

export interface WindowHandle {
  id: string;
  el: HTMLElement;
  body: HTMLElement;
  titlebar: HTMLElement;
  appId: string;
  options: Record<string, unknown>;
  setTitle(title: string): void;
  setIcon(name: string): void;
  close(force?: boolean): Promise<void>;
  minimize(): void;
  maximize(): void;
  unmaximize(): void;
  toggleMaximize(): void;
  restore(): void;
  focus(): void;
  isMaximized(): boolean;
  isMinimized(): boolean;
  isFocused(): boolean;
  onBeforeClose(fn: () => boolean | Promise<boolean>): void;
}

export interface WindowManager {
  open(options: {
    appId?: string;
    title?: string;
    icon?: string;
    color?: string;
    width?: number;
    height?: number;
    minWidth?: number;
    minHeight?: number;
    resizable?: boolean;
    content?: HTMLElement;
    onClose?: () => void;
  }): WindowHandle;
  list(): WindowInfo[];
  get(id: string): WindowInfo | null;
  focus(id: string): void;
  minimize(id: string): void;
  restore(id: string): void;
  maximize(id: string): void;
  unmaximize(id: string): void;
  toggleMaximize(id: string): void;
  close(id: string, force?: boolean): Promise<void>;
  cycle(dir?: number): void;
}

export interface MintStorageUsage {
  keys: number;
  bytes: number;
  available: boolean;
}

export interface MintStorageEntry {
  name: string;
  key: string;
  value: string;
}

export interface MintStorage {
  available: boolean;
  key(name?: string): string;
  keyName(fullKey?: string): string;
  getItem(name: string): string | null;
  setItem(name: string, value: string): void;
  removeItem(name: string): void;
  get<T = unknown>(name: string, fallback?: T): T;
  set(name: string, value: unknown): void;
  keys(): string[];
  entries(): MintStorageEntry[];
  usage(): MintStorageUsage;
  subscribe(name: string, fn: (name: string) => void): () => void;
  clear(): void;
  snapshot(): { prefix: string; version: number; savedAt: number; entries: Record<string, string> };
  restore(snapshot: { entries: Record<string, string> }): void;
}

export type ServiceState = 'registered' | 'running' | 'stopped';

export interface MintInitService {
  id: string;
  name: string;
  version: string;
  description: string;
  critical: boolean;
  state: ServiceState;
  pid: number | null;
  startedAt: number | null;
  stoppedAt: number | null;
}

export interface MintInitStatus {
  uptime: number;
  total: number;
  running: number;
  services: MintInitService[];
  units: MintInitUnitStatus[];
}

export interface MintInitUnitStatus {
  id: string;
  name: string;
  description: string;
  state: 'registered' | 'running' | 'stopped';
  startedAt: number | null;
  total: number;
  running: number;
  services: Array<{ id: string; name: string; state: ServiceState; pid: number | null }>;
}

export interface MintInitUnit {
  id: string;
  name: string;
  description: string;
  state: 'registered' | 'running' | 'stopped';
  services: Set<string>;
  add(...ids: Array<string | string[]>): MintInitUnit;
  start(): MintInitUnit;
  stop(): MintInitUnit;
  status(): MintInitUnitStatus;
}

export interface MintInit {
  register(service: { id: string; name?: string; version?: string; description?: string; critical?: boolean }): MintInitService;
  start(id: string, details?: Partial<MintInitService>): MintInitService;
  stop(id: string): MintInitService;
  restart(id: string): MintInitService;
  get(id: string): MintInitService | null;
  list(): MintInitService[];
  running(): MintInitService[];
  createUnit(id: string, options?: { name?: string; description?: string }): MintInitUnit;
  getUnit(id: string): MintInitUnit | null;
  unitStatus(): MintInitUnitStatus[];
  status(): MintInitStatus;
  subscribe(fn: (status: MintInitStatus) => void): () => void;
  recentEvents(limit?: number): Array<{ at: number; message: string; service: string | null }>;
}

export interface MintIndexResult {
  kind: 'file' | 'app';
  id: string;
  title: string;
  path: string;
  description: string;
  snippet: string;
  score: number;
}

export interface MintIndexStats {
  entries: number;
  files: number;
  apps: number;
  builtAt: number;
}

export interface MintIndex {
  rebuild(): MintIndexStats;
  search(query: string, options?: { limit?: number; kind?: 'file' | 'app' | null }): MintIndexResult[];
  stats(): MintIndexStats;
  destroy(): void;
}

export interface MintJSLog {
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
}

export interface MintJSRunResult {
  logs: MintJSLog[];
  result: string;
  duration: number;
}

export interface MintJS {
  runs: number;
  active: number;
  lastDuration: number;
  run(code: string, options?: { timeout?: number }): Promise<MintJSRunResult>;
}

export interface MintWASM {
  supported: boolean;
  runs: number;
  lastModule: WebAssembly.Module | null;
  instantiate(
    source: Uint8Array | ArrayBuffer | ArrayBufferView | string,
    imports?: WebAssembly.Imports
  ): Promise<{ instance: WebAssembly.Instance; module: WebAssembly.Module; exports: WebAssembly.Exports }>;
  loadDemo(): Promise<WebAssembly.Exports>;
}

export interface MintExtra {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  default: boolean;
  enabled: boolean;
}

export interface MintPlusOne {
  list(): MintExtra[];
  isEnabled(id: string): boolean;
  setEnabled(id: string, enabled: boolean): boolean;
  toggle(id: string): boolean;
  subscribe(fn: (extras: MintExtra[]) => void): () => void;
}

export interface MintKernelInfo {
  name: string;
  version: string;
  arch: string;
  scheduler: string;
  shell: string;
  wm: string;
}

export interface MintKernelSnapshot extends MintKernelInfo {
  uptime: number;
  capabilities: Record<string, boolean>;
  language: string;
  cores: number;
  online: boolean;
  platform: string;
}

export interface MintKernel {
  info: MintKernelInfo;
  capabilities: Record<string, boolean>;
  uptime(): number;
  capability(name: string): boolean;
  snapshot(): MintKernelSnapshot;
}

export interface MintVerInfo {
  version: string;
  codename: string;
  channel: string;
  build: string;
  major: number;
  minor: number;
  patch: number;
  components: Record<string, string>;
}

export interface MintVer {
  readonly version: string;
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  codename: string;
  channel: string;
  build: string;
  parts(version?: string): number[];
  compare(a: string, b: string): number;
  isNewer(a: string, b: string): boolean;
  register(name: string, version?: string): MintVer;
  component(name: string): string | null;
  list(): Array<{ name: string; version: string }>;
  info(): MintVerInfo;
  toString(): string;
}

export interface MintOSIdentityInfo {
  name: string;
  short: string;
  version: string;
  codename: string;
  vendor: string;
  kernel: string;
  kernelVersion: string;
  arch: string;
  shell: string;
  wm: string;
  host: string;
  locale: string;
  timezone: string;
  services: number;
  uptime: number;
}

export interface MintOSIdentity {
  info(): MintOSIdentityInfo;
  summary(): string;
}

export interface MintLithiumSnapshot {
  fps: number;
  measuredFps: number;
  frames: number;
  memory: { used: number; total: number; limit: number } | null;
  battery: { level: number; charging: boolean } | null;
  online: boolean;
  cores: number;
  uptime: number;
  visibility: DocumentVisibilityState;
}

export interface MintLithium {
  running: boolean;
  fps: number;
  start(): void;
  stop(): void;
  memory(): { used: number; total: number; limit: number } | null;
  snapshot(): MintLithiumSnapshot;
  subscribe(fn: (snapshot: MintLithiumSnapshot) => void): () => void;
}

export interface MintFontSpec {
  id: string;
  name: string;
  tagline: string;
  stack: string;
  weight: string;
  tracking: string;
  shadow: string;
  active?: boolean;
}

export interface MintFont {
  list(): MintFontSpec[];
  get(id: string): MintFontSpec | null;
  current(): MintFontSpec | null;
  use(id: string): boolean;
  reset(): void;
  applyCurrent(): void;
}

export interface MintCursorTheme {
  id: string;
  name: string;
  description: string;
  cursors: { default: string; pointer: string };
  active?: boolean;
}

export interface MintCursor {
  list(): MintCursorTheme[];
  get(id: string): MintCursorTheme | null;
  current(): MintCursorTheme;
  use(id: string): boolean;
  apply(): void;
}

export interface MintVMResult {
  output: string[];
  stack: number[];
  memory: number[];
  steps: number;
  halted: boolean;
  instructions: number;
}

export interface MintVM {
  runs: number;
  last: MintVMResult | null;
  assemble(source: string): {
    instructions: Array<{ op: string; args: string[]; line: number }>;
    labels: Map<string, number>;
  };
  run(source: string, options?: { maxSteps?: number }): MintVMResult;
  runDemo(): MintVMResult;
}

export interface MintBMEntry {
  id: string;
  name: string;
  kernel: string;
  init: string;
  arch: string;
  stages: string[];
  default: boolean;
  selected: boolean;
}

export interface MintBMPlan {
  loader: string;
  entry: Omit<MintBMEntry, 'selected'>;
  arch: string;
  mode: string;
  stages: string[];
  at: number;
}

export interface MintBM {
  name: string;
  version: string;
  list(): MintBMEntry[];
  get(id: string): Omit<MintBMEntry, 'selected'> | null;
  getDefault(): Omit<MintBMEntry, 'selected'>;
  select(id: string): boolean;
  plan(id?: string): MintBMPlan;
  markBooted(): unknown;
  status(): {
    name: string; version: string; selected: string;
    entry: Omit<MintBMEntry, 'selected'> | null;
    entries: MintBMEntry[]; booted: boolean; uptime: number;
  };
}

export interface MintBootX64Info {
  name: string;
  arch: string;
  stage: string;
  mode: string;
  emulated: boolean;
  firmware: string;
  handoff: boolean;
  kernel: string | null;
  note: string;
  uptime: number;
}

export interface MintBootX64 {
  info(): MintBootX64Info;
  handoffTo(kernel?: string): MintBootX64Info;
  status(): MintBootX64Info & { handedOff: boolean };
}

export interface MintTreeNode {
  path: string;
  name: string;
  type: 'file' | 'dir';
}

export interface MintTreeStats {
  files: number;
  dirs: number;
  total: number;
}

export interface MintTree {
  children(dirPath?: string): MintTreeNode[];
  walk(dirPath?: string): MintTreeNode[];
  stats(): MintTreeStats;
  paths(): string[];
}

export interface MintUEFIInfo {
  name: string;
  stage: string;
  mode: string;
  firmware: string;
  note: string;
  uptime: number;
}

export interface MintUEFI {
  info(): MintUEFIInfo;
  status(): MintUEFIInfo;
}

export interface MintDesktopInfo {
  name: string;
  shellOn: boolean;
  note: string;
}

export interface MintDesktop {
  turnOnShell(): MintDesktopInfo;
  info(): MintDesktopInfo;
  status(): MintDesktopInfo;
}

export interface MintMProcess {
  pid: number;
  id: string;
  appId: string;
  title: string;
  state: 'running' | 'idle' | 'sleeping';
  focused: boolean;
  minimized: boolean;
  maximized: boolean;
}

export interface MintMSnapshot {
  processes: MintMProcess[];
  services: Array<{ id: string; name: string; state: string; pid: number | null; critical: boolean }>;
  fps: number | null;
  memory: { used: number; total: number; limit: number } | null;
  battery: { level: number; charging: boolean } | null;
  online: boolean;
  uptime: number;
  windows: number;
  serviceCount: number;
  files: number;
}

export interface MintM {
  processes(): MintMProcess[];
  services(): MintMSnapshot['services'];
  snapshot(): MintMSnapshot;
  focus(id: string): void;
  close(id: string): Promise<void> | undefined;
}

export interface MintGLInfo {
  vendor: string;
  renderer: string;
  version: string;
  shadingLanguage: string;
  maxTexture: number;
  maxRenderbuffer: number;
  antialias: boolean;
}

export interface MintGLStatus {
  name: string;
  version: string;
  uses: string[];
  supported: boolean;
  webgl1: boolean;
  webgl2: boolean;
  webrtc: boolean;
  info: MintGLInfo | null;
  capabilities: Record<string, boolean>;
}

export interface MintGL {
  name: string;
  version: string;
  uses: string[];
  supported: boolean;
  webgl1: boolean;
  webgl2: boolean;
  webrtc: boolean;
  info: MintGLInfo | null;
  createContext(canvas: HTMLCanvasElement, options?: WebGLContextAttributes): WebGLRenderingContext | WebGL2RenderingContext;
  clear(gl: WebGLRenderingContext | WebGL2RenderingContext, r?: number | number[], g?: number, b?: number, a?: number): void;
  enableBlend(gl: WebGLRenderingContext | WebGL2RenderingContext): void;
  disableBlend(gl: WebGLRenderingContext | WebGL2RenderingContext): void;
  bindTexture(gl: WebGLRenderingContext | WebGL2RenderingContext, texture: WebGLTexture | null, unit?: number): void;
  compileShader(gl: WebGLRenderingContext | WebGL2RenderingContext, type: number, source: string): WebGLShader;
  createProgram(gl: WebGLRenderingContext | WebGL2RenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram;
  capabilities(): Record<string, boolean>;
  status(): MintGLStatus;
}

export interface MintWorkerStats {
  workers: number;
  size: number;
  pending: number;
  completed: number;
  failed: number;
  uptime: number;
}

export interface MintRegistryValue {
  name: string;
  type: string;
  data: string;
}

export interface MintRegistry {
  exists(path: string): boolean;
  createKey(path: string): string;
  deleteKey(path: string): boolean;
  listValues(path: string): MintRegistryValue[];
  setValue(path: string, name: string, data: string, type?: string): MintRegistryValue;
  getValue(path: string, name: string, fallback?: string | null): string | null;
  deleteValue(path: string, name: string): boolean;
  getPasswordHex(): string;
  setPasswordHex(hex: string): string;
  setPasswordText(text: string): string;
  getPasswordText(): string;
  fullPath(path?: string): string;
  tree(): unknown;
  hivesTree(): unknown[];
  exportJSON(): string;
}

export interface MintAppmManifest {
  format: 'mint-appm';
  version: 1;
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  kind: 'note' | 'launch' | 'link';
  text?: string;
  target?: string;
  url?: string;
}

export interface MintAppm {
  installedManifests(): MintAppmManifest[];
  list(): MintAppmManifest[];
  install(input: string | MintAppmManifest): MintAppmManifest;
  installFromFile(path: string): MintAppmManifest;
  uninstall(id: string): boolean;
  isBuiltinApp(id: string): boolean;
  canUninstall(id: string): boolean;
  loadInstalled(): { count: number; errors: string[] };
  encode(manifest: MintAppmManifest): string;
  idFromName(name: string): string;
}

export interface MintZipFileInput {
  name: string;
  data?: string | Uint8Array;
  text?: string;
}

export interface MintZipEntry {
  name: string;
  data: Uint8Array;
  text: string;
}

export interface MintZip {
  name: string;
  version: string;
  crc32(data: Uint8Array): number;
  zip(files: MintZipFileInput[]): Promise<Uint8Array>;
  zipTextFiles(files: MintZipFileInput[]): Promise<Uint8Array>;
  unzip(data: Uint8Array | ArrayBuffer): Promise<MintZipEntry[]>;
  download(filename: string, data: Uint8Array): number;
  status(): { name: string; version: string; ready: boolean; formats: string[] };
}

export interface DevStorePublished {
  appVersion: string;
  author: string;
  publishedAt: string;
  filePath: string;
  manifest: MintAppmManifest;
}

export interface AppmRunnerPublishResult {
  manifest: MintAppmManifest;
  zipBytes: Uint8Array;
  filePath: string;
  record: DevStorePublished | null;
}

export interface MintAppmRunner {
  dependencies(): Array<{ name: string; ok: boolean; detail: string }>;
  status(): { name: string; ready: boolean; runs: number; lastRunAt: number | null; installed: number; uptime: number };
  runInstalled(id: string, os?: MintOS): unknown;
  runManifest(manifest: MintAppmManifest, os?: MintOS): MintAppmManifest;
  runFile(path: string, os?: MintOS): MintAppmManifest;
  makeZip(manifest: MintAppmManifest, meta?: { appVersion?: string; author?: string; publishedAt?: string }): Promise<Uint8Array>;
  publish(manifest: MintAppmManifest, os: MintOS, meta?: { appVersion?: string; author?: string }): Promise<AppmRunnerPublishResult>;
  publishFile(path: string, os: MintOS, meta?: { appVersion?: string; author?: string }): Promise<AppmRunnerPublishResult>;
  published(): DevStorePublished[];
  zipForPublished(record: DevStorePublished): Promise<Uint8Array>;
  unpublish(id: string, os?: MintOS): boolean;
  bumpVersion(version: string): string;
}

export interface MintAppz {
  parse(input: string | Uint8Array): Promise<MintAppmManifest>;
  runFile(path: string, os?: MintOS): Promise<{ manifest: MintAppmManifest; handle: unknown }>;
  makePortableZip(manifest: MintAppmManifest): Promise<Uint8Array>;
  ensureSamples(): Promise<number>;
  status(): { name: string; runs: number; lastRunAt: number | null };
}

export interface MintImportedFile {
  name: string;
  path: string;
  size: number;
  encoding: 'text' | 'base64';
}

export interface MintFileApi {
  importFiles(files: FileList | File[], dir?: string): Promise<MintImportedFile[]>;
  downloadFile(path: string): number;
  fileBytes(path: string): Uint8Array;
  list(dir?: string): unknown[];
  read(path: string): string;
  write(path: string, content: string): string;
  exists(path: string): boolean;
  status(): { name: string; files: number; bytes: number };
}

export interface MintMedia {
  listMedia(): string[];
  urlFor(path: string): string;
  ensureSamples(): Promise<number>;
  status(): { name: string; media: number };
}

export interface MintArchiveEntry {
  name: string;
  size: number;
  type: 'file' | 'dir';
  unextractable?: boolean;
}

export interface MintArchive {
  listArchives(): string[];
  list(path: string): Promise<MintArchiveEntry[]>;
  extractEntry(archivePath: string, entryName: string, destDir: string): Promise<string>;
  extractAll(archivePath: string, destDir: string): Promise<string[]>;
  ensureSamples(): Promise<number>;
  status(): { name: string; archives: number };
}

export interface MintEfi {
  ensureEfiPartition(): number;
  isMounted(): boolean;
  mount(os?: MintOS): Promise<{ already: boolean; mounted?: boolean; entry?: unknown; boot?: unknown; resources?: { wallpaper?: string; accent?: string } | null; logs: string[] }>;
  unmount(): boolean;
  status(): { name: string; path: string; mounted: boolean; files: string[] };
}

export interface BaseCssCheck {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
}

export interface BaseCssValidationResult {
  ok: boolean;
  name: string;
  checkedAt: number;
  durationMs: number;
  checks: { total: number; passed: number; failed: number };
  results: BaseCssCheck[];
}

export interface BaseCssValidation {
  validate(): BaseCssValidationResult;
}

export interface ScramjetFrameLike {
  go(url: string): void;
  reload(): void;
  back(): void;
  forward(): void;
  element: HTMLIFrameElement;
}

export interface MintScramjet {
  ready: boolean;
  failed: Error | null;
  getWispUrl(): string;
  setWispUrl(url: string): string;
  init(): Promise<MintScramjet>;
  loadInto(el: HTMLIFrameElement): Promise<ScramjetFrameLike>;
  go(url: string): boolean;
  reload(): boolean;
  back(): boolean;
  forward(): boolean;
}

export interface MintBiosSettings {
  splashSkip: boolean;
  dosDefault: boolean;
}

export interface MintBiosExitOptions {
  onExit?: (mode: 'save-continue' | 'discard-continue' | 'save-reset' | 'discard-reset') => void;
}

export interface MintBIOS {
  isOpen(): boolean;
  getSettings(): MintBiosSettings;
  saveSettings(settings: MintBiosSettings): void;
  open(os: MintOS, options?: MintBiosExitOptions): void;
}

export interface MintBootMenuOptions {
  onResumeBoot?: () => void;
}

export interface MintBootMenu {
  isOpen(): boolean;
  open(os: MintOS, options?: MintBootMenuOptions): void;
}

export interface MintPalette {
  isOpen(): boolean;
  bind(os: MintOS): void;
  open(os?: MintOS): void;
  close(): void;
  toggle(os?: MintOS): void;
}

export type CrashScreenKind = 'bsod' | 'black' | 'psod' | 'rsod' | 'wsod' | 'nodevice';

export interface MintCrashScreens {
  isShowing(): boolean;
  show(kind: string): CrashScreenKind;
  randomKind(): CrashScreenKind;
  random(): CrashScreenKind;
  getTriggerConfig(): { enabled: boolean; minutes: number };
  setTriggerConfig(patch: Partial<{ enabled: boolean; minutes: number }>): { enabled: boolean; minutes: number };
  armRandomTrigger(os: MintOS): void;
  dismiss(): void;
}

export interface MintWorker {
  size: number;
  run<T = unknown>(task: string, payload?: unknown, options?: { timeout?: number }): Promise<T>;
  stats(): MintWorkerStats;
  benchmark(): Promise<{ fib: number; primes: { count: number; last: number }; hash: string; ms: number }>;
  terminate(): void;
}

export interface StoreItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  optional: boolean;
  installed: boolean;
  category: 'Extras' | 'Built-in' | 'System';
  featured: boolean;
  size: string;
}

export interface MintStore {
  list(): StoreItem[];
  get(id: string): StoreItem | null;
  featured(): StoreItem | null;
  installed(): StoreItem[];
  search(query?: string): StoreItem[];
  categories(): string[];
  stats(): { total: number; installed: number; extras: number; extrasInstalled: number };
}

export interface ToastOptions {
  title: string;
  message?: string;
  icon?: string;
  timeout?: number;
}

export interface MintOS {
  version: string;
  codename: string;
  apps: AppManifest[];
  fs: VirtualFS;
  settings: SettingsStore;
  wm: WindowManager;
  storage: MintStorage;
  init: MintInit;
  index: MintIndex;
  mintjs: MintJS;
  mintwasm: MintWASM;
  plusone: MintPlusOne;
  kernelInfo: MintKernel;
  ver: MintVer;
  identity: MintOSIdentity;
  lithium: MintLithium;
  mintfont: MintFont;
  mintcursor: MintCursor;
  vm: MintVM;
  bootManager: MintBM;
  bootX64: MintBootX64;
  mintTree: MintTree;
  mintUEFI: MintUEFI;
  mintDesktop: MintDesktop;
  mintm: MintM;
  mintgl: MintGL;
  store: MintStore;
  init1a: MintInitUnit;
  init1b: MintInitUnit;
  worker: MintWorker;
  registry: MintRegistry;
  appm: MintAppm;
  mintZip: MintZip;
  appmRunner: MintAppmRunner;
  appz: MintAppz;
  fileApi: MintFileApi;
  media: MintMedia;
  archive: MintArchive;
  efi: MintEfi;
  baseCssValidation: BaseCssValidation;
  scramjet: MintScramjet;
  bios: MintBIOS;
  bootMenu: MintBootMenu;
  palette: MintPalette;
  crashScreens: MintCrashScreens;
  notifications: Array<{ id: string; title: string; message: string; icon: string; at: number; read: boolean }>;
  notify(options: ToastOptions): void;
  openApp(id: AppId | string, options?: AppOpenOptions): WindowHandle | null;
  openFile(path: string): WindowHandle | null;
  setExtra(id: string, enabled: boolean): boolean;
  lock(): void;
  unlock(): void;
  restart(): void;
  shutdown(): void;
}

export interface AppManifest {
  id: AppId | string;
  name: string;
  icon: string;
  color: string;
  description: string;
  singleton?: boolean;
  optional?: boolean;
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  mount(win: WindowHandle, os: MintOS, options?: AppOpenOptions): void;
}

declare global {
  interface Window {
    mintss: MintOS;
    webkitAudioContext?: typeof AudioContext;
  }
}
