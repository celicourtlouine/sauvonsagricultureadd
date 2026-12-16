var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-mGautk/functionsWorker-0.8270436548275787.mjs
import { Writable } from "node:stream";
import { EventEmitter } from "node:events";
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
__name2(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name2(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
__name2(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");
__name2(notImplementedClass, "notImplementedClass");
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  static {
    __name2(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark2");
  }
  static {
    __name2(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  static {
    __name2(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  static {
    __name2(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  static {
    __name2(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  static {
    __name2(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  static {
    __name2(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;
var noop_default = Object.assign(() => {
}, { __unenv__: true });
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;
globalThis.console = console_default;
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name2(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime2"), "hrtime"), { bigint: /* @__PURE__ */ __name2(/* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint"), "bigint") });
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  static {
    __name2(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  static {
    __name2(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};
var NODE_VERSION = "22.14.0";
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "_Process");
  }
  static {
    __name2(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw /* @__PURE__ */ createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw /* @__PURE__ */ createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw /* @__PURE__ */ createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw /* @__PURE__ */ createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw /* @__PURE__ */ createNotImplementedError("process.kill");
  }
  abort() {
    throw /* @__PURE__ */ createNotImplementedError("process.abort");
  }
  dlopen() {
    throw /* @__PURE__ */ createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw /* @__PURE__ */ createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw /* @__PURE__ */ createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw /* @__PURE__ */ createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw /* @__PURE__ */ createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw /* @__PURE__ */ createNotImplementedError("process.openStdin");
  }
  assert() {
    throw /* @__PURE__ */ createNotImplementedError("process.assert");
  }
  binding() {
    throw /* @__PURE__ */ createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name2(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;
globalThis.process = process_default;
var SESSION_COOKIE = "sla_session";
var SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;
var PASSWORD_ITERATIONS = 1e5;
var encoder = new TextEncoder();
var toPublicSession = /* @__PURE__ */ __name2((user) => ({
  user: {
    id: user.id,
    email: user.email,
    user_metadata: { full_name: user.full_name }
  }
}), "toPublicSession");
var isSameOriginRequest = /* @__PURE__ */ __name2((request) => request.headers.get("Origin") === new URL(request.url).origin, "isSameOriginRequest");
var toHex = /* @__PURE__ */ __name2((bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(""), "toHex");
var fromHex = /* @__PURE__ */ __name2((hex) => {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return new Uint8Array();
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
}, "fromHex");
var sha256 = /* @__PURE__ */ __name2(async (value) => toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)))), "sha256");
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS },
    key,
    256
  );
  return `pbkdf2_sha256$${PASSWORD_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}
__name(hashPassword, "hashPassword");
__name2(hashPassword, "hashPassword");
var equalBytes = /* @__PURE__ */ __name2((left, right) => {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
}, "equalBytes");
async function verifyPassword(password, encoded) {
  const parts = encoded?.split("$") ?? [];
  const algorithm = parts[0];
  const iterations = Number.parseInt(parts[1] ?? "", 10);
  const salt = fromHex(parts[2] ?? "");
  const expected = fromHex(parts[3] ?? "");
  const validFormat = algorithm === "pbkdf2_sha256" && Number.isInteger(iterations) && iterations >= 1e5 && iterations <= 5e5 && salt.length === 16 && expected.length === 32;
  const candidateSalt = validFormat ? salt : new Uint8Array(16);
  const candidateIterations = validFormat ? iterations : PASSWORD_ITERATIONS;
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: candidateSalt,
      iterations: candidateIterations
    },
    key,
    256
  );
  return Boolean(encoded && validFormat && equalBytes(new Uint8Array(bits), expected));
}
__name(verifyPassword, "verifyPassword");
__name2(verifyPassword, "verifyPassword");
var getCookieValue = /* @__PURE__ */ __name2((request) => {
  const cookie = request.headers.get("Cookie");
  if (!cookie) return null;
  const prefix = `${SESSION_COOKIE}=`;
  const entry = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  return value && /^[0-9a-f]{64}$/.test(value) ? value : null;
}, "getCookieValue");
var sessionCookie = /* @__PURE__ */ __name2((request, token) => {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}, "sessionCookie");
var expiredSessionCookie = /* @__PURE__ */ __name2((request) => {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}, "expiredSessionCookie");
async function createSession(db, userId) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1e3).toISOString();
  await db.prepare(
    "INSERT INTO auth_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).bind(tokenHash, userId, expiresAt, now.toISOString()).run();
  return { token, tokenHash };
}
__name(createSession, "createSession");
__name2(createSession, "createSession");
async function getAuthenticatedSession(request, db) {
  const token = getCookieValue(request);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const { results = [] } = await db.prepare(
    `SELECT users.id, users.email,
              TRIM(COALESCE(user_profiles.first_name, '') || ' ' ||
                   COALESCE(user_profiles.last_name, '')) AS full_name
       FROM auth_sessions
       JOIN users ON users.id = auth_sessions.user_id
       LEFT JOIN user_profiles ON user_profiles.id = users.id
       WHERE auth_sessions.token_hash = ? AND auth_sessions.expires_at > ?
       LIMIT 1`
  ).bind(tokenHash, (/* @__PURE__ */ new Date()).toISOString()).all();
  const row = results[0];
  if (!row || typeof row.id !== "string" || typeof row.email !== "string") return null;
  return {
    user: {
      id: row.id,
      email: row.email,
      full_name: typeof row.full_name === "string" ? row.full_name : ""
    },
    tokenHash
  };
}
__name(getAuthenticatedSession, "getAuthenticatedSession");
__name2(getAuthenticatedSession, "getAuthenticatedSession");
async function revokeSession(db, tokenHash) {
  await db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run();
}
__name(revokeSession, "revokeSession");
__name2(revokeSession, "revokeSession");
async function getEditorProfile(db, user) {
  const { results = [] } = await db.prepare(
    `SELECT user_id, email, full_name, role, status
       FROM editor_profiles WHERE user_id = ? LIMIT 1`
  ).bind(user.id).all();
  const row = results[0];
  if (!row || typeof row.user_id !== "string" || typeof row.email !== "string" || typeof row.full_name !== "string" || row.role !== "redacteur" && row.role !== "chef" || row.status !== "pending" && row.status !== "approved" && row.status !== "blocked") {
    return null;
  }
  return {
    user_id: row.user_id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    status: row.status
  };
}
__name(getEditorProfile, "getEditorProfile");
__name2(getEditorProfile, "getEditorProfile");
async function requireApprovedEditor(context2) {
  const session = await getAuthenticatedSession(context2.request, context2.env.DB);
  if (!session) return Response.json({ error: "Authentification requise." }, { status: 401 });
  const profile3 = await getEditorProfile(context2.env.DB, session.user);
  if (!profile3 || profile3.status !== "approved") {
    return Response.json({ error: "Acc\xE8s r\xE9daction non autoris\xE9." }, { status: 403 });
  }
  return { user: session.user, profile: profile3 };
}
__name(requireApprovedEditor, "requireApprovedEditor");
__name2(requireApprovedEditor, "requireApprovedEditor");
async function requireChiefEditor(context2) {
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  if (authorization.profile.role !== "chef") {
    return Response.json({ error: "Acc\xE8s chef de r\xE9daction requis." }, { status: 403 });
  }
  return authorization;
}
__name(requireChiefEditor, "requireChiefEditor");
__name2(requireChiefEditor, "requireChiefEditor");
var BLOCK_KINDS = /* @__PURE__ */ new Set([
  "stat",
  "timeline",
  "value",
  "team",
  "mission",
  "funding",
  "donate"
]);
var isRecord = /* @__PURE__ */ __name2((value) => typeof value === "object" && value !== null && !Array.isArray(value), "isRecord");
var getText = /* @__PURE__ */ __name2((value, field, maxLength, optional = false) => {
  if (optional && (value === null || value === void 0 || value === "")) return null;
  if (typeof value !== "string" || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value.trim();
}, "getText");
var parseBlock = /* @__PURE__ */ __name2((value) => {
  if (!isRecord(value)) throw new Error("Bloc \xC0 propos invalide.");
  const kind = typeof value.kind === "string" ? value.kind : "";
  if (!BLOCK_KINDS.has(kind)) throw new Error("Type de bloc invalide.");
  const sortOrder = value.sort_order;
  if (typeof sortOrder !== "number" || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1e4) {
    throw new Error("Ordre de bloc invalide.");
  }
  const id = typeof value.id === "string" && value.id ? value.id : crypto.randomUUID();
  if (id.length > 128) throw new Error("Identifiant de bloc invalide.");
  return {
    id,
    kind,
    sort_order: sortOrder,
    meta: getText(value.meta, "meta", 2e3) ?? "",
    title_fr: getText(value.title_fr, "title_fr", 2e3) ?? "",
    title_en: getText(value.title_en, "title_en", 2e3, true),
    subtitle_fr: getText(value.subtitle_fr, "subtitle_fr", 2e3) ?? "",
    subtitle_en: getText(value.subtitle_en, "subtitle_en", 2e3, true),
    text_fr: getText(value.text_fr, "text_fr", 2e4) ?? "",
    text_en: getText(value.text_en, "text_en", 2e4, true),
    image_path: getText(value.image_path, "image_path", 1e3, true),
    image_url: getText(value.image_url, "image_url", 2e3, true)
  };
}, "parseBlock");
var onRequestPut = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let blocks;
  try {
    const body = await context2.request.json();
    if (!isRecord(body) || !Array.isArray(body.blocks) || body.blocks.length > 100) {
      return Response.json({ error: "Liste de blocs invalide." }, { status: 400 });
    }
    blocks = body.blocks.map(parseBlock);
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Liste de blocs invalide." },
      { status: 400 }
    );
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const statements = blocks.map(
    (block) => context2.env.DB.prepare(
      `INSERT INTO about_blocks (
        id, kind, sort_order, meta, title_fr, title_en, subtitle_fr, subtitle_en,
        text_fr, text_en, image_path, image_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        kind = excluded.kind, sort_order = excluded.sort_order, meta = excluded.meta,
        title_fr = excluded.title_fr, title_en = excluded.title_en,
        subtitle_fr = excluded.subtitle_fr, subtitle_en = excluded.subtitle_en,
        text_fr = excluded.text_fr, text_en = excluded.text_en,
        image_path = excluded.image_path, image_url = excluded.image_url,
        updated_at = excluded.updated_at`
    ).bind(
      block.id,
      block.kind,
      block.sort_order,
      block.meta,
      block.title_fr,
      block.title_en,
      block.subtitle_fr,
      block.subtitle_en,
      block.text_fr,
      block.text_en,
      block.image_path,
      block.image_url,
      now,
      now
    )
  );
  try {
    if (statements.length > 0) await context2.env.DB.batch(statements);
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de mise \xE0 jour des blocs dans D1", error3);
    return Response.json({ error: "Impossible d\u2019enregistrer les blocs." }, { status: 500 });
  }
}, "onRequestPut");
var onRequestDelete = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let ids;
  try {
    const body = await context2.request.json();
    if (!isRecord(body) || !Array.isArray(body.ids) || body.ids.length > 100 || body.ids.some((id) => typeof id !== "string" || id.length > 128)) {
      return Response.json({ error: "Liste d\u2019identifiants invalide." }, { status: 400 });
    }
    ids = [...new Set(body.ids.filter((id) => typeof id === "string"))];
  } catch {
    return Response.json({ error: "Donn\xE9es JSON invalides." }, { status: 400 });
  }
  if (ids.length === 0) return Response.json({ success: true });
  const placeholders = ids.map(() => "?").join(", ");
  try {
    await context2.env.DB.prepare(`DELETE FROM about_blocks WHERE id IN (${placeholders})`).bind(...ids).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de suppression des blocs dans D1", error3);
    return Response.json({ error: "Impossible de supprimer les blocs." }, { status: 500 });
  }
}, "onRequestDelete");
var PAGE_COLUMNS = /* @__PURE__ */ new Set([
  "tagline_fr",
  "tagline_en",
  "kicker_fr",
  "kicker_en",
  "title_fr",
  "title_en",
  "lead_fr",
  "lead_en",
  "hero_path",
  "hero_url",
  "story_image_path",
  "story_image_url",
  "story_kicker_fr",
  "story_kicker_en",
  "story_title_fr",
  "story_title_en",
  "story1_fr",
  "story1_en",
  "story2_fr",
  "story2_en",
  "story3_fr",
  "story3_en",
  "quote_fr",
  "quote_en",
  "quote_author_fr",
  "quote_author_en",
  "stats_kicker_fr",
  "stats_kicker_en",
  "values_kicker_fr",
  "values_kicker_en",
  "values_intro_fr",
  "values_intro_en",
  "mission_title_fr",
  "mission_title_en",
  "mission_intro_fr",
  "mission_intro_en",
  "funding_title_fr",
  "funding_title_en",
  "funding_intro_fr",
  "funding_intro_en",
  "funding_note_fr",
  "funding_note_en",
  "team_title_fr",
  "team_title_en",
  "team_text_fr",
  "team_text_en",
  "cta_title_fr",
  "cta_title_en",
  "cta_text_fr",
  "cta_text_en",
  "contact_title_fr",
  "contact_title_en",
  "contact_address_fr",
  "contact_address_en",
  "contact_phone_fr",
  "contact_phone_en",
  "contact_email_fr",
  "contact_email_en",
  "contact_hours_fr",
  "contact_hours_en"
]);
var isRecord2 = /* @__PURE__ */ __name2((value) => typeof value === "object" && value !== null && !Array.isArray(value), "isRecord");
var onRequestPut2 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let fields;
  try {
    const body = await context2.request.json();
    if (!isRecord2(body)) return Response.json({ error: "Contenu \xC0 propos invalide." }, { status: 400 });
    fields = Object.entries(body).filter(([key]) => PAGE_COLUMNS.has(key)).map(([key, value]) => {
      const maxLength = key.startsWith("tagline_") ? 64 : 5e4;
      if (value !== null && (typeof value !== "string" || value.length > maxLength)) {
        throw new Error(`Champ ${key} invalide.`);
      }
      if (key === "tagline_fr" && (typeof value !== "string" || !value.trim())) {
        throw new Error("L\u2019accroche en fran\xE7ais ne peut pas \xEAtre vide.");
      }
      return [key, typeof value === "string" ? value.trim() || null : null];
    });
    if (fields.length === 0) {
      return Response.json({ error: "Aucun champ \xC0 propos \xE0 enregistrer." }, { status: 400 });
    }
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Contenu \xC0 propos invalide." },
      { status: 400 }
    );
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const columns = fields.map(([key]) => key);
  const values = fields.map(([, value]) => value);
  const insertColumns = ["id", ...columns, "updated_at"];
  const placeholders = insertColumns.map(() => "?").join(", ");
  const updates = [...columns, "updated_at"].map((column) => `${column} = excluded.${column}`).join(", ");
  try {
    await context2.env.DB.prepare(
      `INSERT INTO about_page (${insertColumns.join(", ")})
       VALUES (${placeholders})
       ON CONFLICT(id) DO UPDATE SET ${updates}`
    ).bind(1, ...values, now).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de mise \xE0 jour de la page \xC0 propos dans D1", error3);
    return Response.json({ error: "Impossible d\u2019enregistrer la page \xC0 propos." }, { status: 500 });
  }
}, "onRequestPut");
var onRequestGet = /* @__PURE__ */ __name2(async (context2) => {
  try {
    const session = await getAuthenticatedSession(context2.request, context2.env.DB);
    if (!session) {
      return Response.json({ error: "Authentification requise." }, { status: 401 });
    }
    const profile3 = await getEditorProfile(context2.env.DB, session.user);
    return Response.json(
      {
        session: toPublicSession(session.user),
        profile: profile3
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error3) {
    console.error("\xC9chec de lecture du profil r\xE9daction D1", error3);
    return Response.json({ error: "Impossible de charger le profil r\xE9daction." }, { status: 500 });
  }
}, "onRequestGet");
var WINDOW_MS = 15 * 60 * 1e3;
var MAX_ATTEMPTS = 5;
var recordFailure = /* @__PURE__ */ __name2(async (db, email, previous, now) => {
  const previousWindow = typeof previous?.window_started_at === "string" ? Date.parse(previous.window_started_at) : Number.NaN;
  const withinWindow = Number.isFinite(previousWindow) && now.getTime() - previousWindow < WINDOW_MS;
  const previousAttempts = typeof previous?.attempts === "number" ? previous.attempts : Number.NaN;
  const attempts = withinWindow && Number.isInteger(previousAttempts) ? previousAttempts + 1 : 1;
  const windowStartedAt = withinWindow && typeof previous?.window_started_at === "string" ? previous.window_started_at : now.toISOString();
  const lockedUntil = attempts >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS).toISOString() : null;
  await db.prepare(
    `INSERT INTO auth_login_attempts (email, attempts, window_started_at, locked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         attempts = excluded.attempts,
         window_started_at = excluded.window_started_at,
         locked_until = excluded.locked_until`
  ).bind(email, attempts, windowStartedAt, lockedUntil).run();
}, "recordFailure");
var onRequestPost = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  let body;
  try {
    body = await context2.request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Donn\xE9es de connexion invalides." }, { status: 400 });
  }
  const { email: rawEmail, password, editorial } = body;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 1 || password.length > 128) {
    return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }
  try {
    const db = context2.env.DB;
    const { results: attemptRows = [] } = await db.prepare("SELECT attempts, window_started_at, locked_until FROM auth_login_attempts WHERE email = ? LIMIT 1").bind(email).all();
    const attempt = attemptRows[0];
    const lockedUntil = typeof attempt?.locked_until === "string" ? Date.parse(attempt.locked_until) : Number.NaN;
    if (Number.isFinite(lockedUntil) && lockedUntil > Date.now()) {
      return Response.json(
        { error: "TOO_MANY_ATTEMPTS" },
        { status: 429 }
      );
    }
    const { results: userRows = [] } = await db.prepare("SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1").bind(email).all();
    const user = userRows[0];
    const passwordHash = typeof user?.password_hash === "string" ? user.password_hash : null;
    const passwordValid = await verifyPassword(password, passwordHash);
    if (!user || typeof user.id !== "string" || typeof user.email !== "string" || !passwordValid) {
      await recordFailure(db, email, attempt, /* @__PURE__ */ new Date());
      return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
    }
    await db.prepare("DELETE FROM auth_login_attempts WHERE email = ?").bind(email).run();
    if (editorial === true) {
      const editor = await getEditorProfile(db, { id: user.id, email: user.email, full_name: "" });
      if (!editor || editor.status !== "approved") {
        return Response.json({ error: "Acc\xE8s r\xE9daction non autoris\xE9. Contactez l\u2019administrateur." }, { status: 403 });
      }
    }
    const { token } = await createSession(db, user.id);
    const { results: profileRows = [] } = await db.prepare("SELECT first_name, last_name FROM user_profiles WHERE id = ? LIMIT 1").bind(user.id).all();
    const profile3 = profileRows[0];
    const fullName = [profile3?.first_name, profile3?.last_name].filter((part) => typeof part === "string" && part.trim().length > 0).join(" ");
    return Response.json(
      {
        session: toPublicSession({
          id: user.id,
          email: user.email,
          full_name: fullName
        })
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": sessionCookie(context2.request, token)
        }
      }
    );
  } catch (error3) {
    console.error("\xC9chec de connexion D1", error3);
    return Response.json({ error: "Impossible de se connecter." }, { status: 500 });
  }
}, "onRequestPost");
var onRequestPost2 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  try {
    const session = await getAuthenticatedSession(context2.request, context2.env.DB);
    if (session) await revokeSession(context2.env.DB, session.tokenHash);
    return Response.json(
      { success: true },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": expiredSessionCookie(context2.request)
        }
      }
    );
  } catch (error3) {
    console.error("\xC9chec de fermeture de la session D1", error3);
    return Response.json({ error: "Impossible de fermer la session." }, { status: 500 });
  }
}, "onRequestPost");
var onRequestPost3 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  let body;
  try {
    body = await context2.request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Donn\xE9es d\u2019inscription invalides." }, { status: 400 });
  }
  const { email: rawEmail, password, fullName } = body;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const name = typeof fullName === "string" ? fullName.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8 || password.length > 128 || !name || name.length > 100) {
    return Response.json(
      { error: "V\xE9rifiez votre nom, votre courriel et votre mot de passe (8 caract\xE8res minimum)." },
      { status: 400 }
    );
  }
  try {
    const { results = [] } = await context2.env.DB.prepare(
      "SELECT id FROM users WHERE email = ? LIMIT 1"
    ).bind(email).all();
    if (results.length > 0) {
      return Response.json({ error: "EMAIL_EXISTS" }, { status: 409 });
    }
    const userId = crypto.randomUUID();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const [firstName, ...lastNameParts] = name.split(/\s+/);
    const passwordHash = await hashPassword(password);
    await context2.env.DB.batch([
      context2.env.DB.prepare(
        "INSERT INTO users (id, email, password_hash, email_verified, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)"
      ).bind(userId, email, passwordHash, now, now),
      context2.env.DB.prepare(
        "INSERT INTO user_profiles (id, first_name, last_name, primary_role, newsletter_subscribed, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)"
      ).bind(userId, firstName, lastNameParts.join(" ") || null, "reader", now, now),
      context2.env.DB.prepare(
        "INSERT INTO user_roles (id, user_id, role, is_verified, created_at) VALUES (?, ?, 'reader', 0, ?)"
      ).bind(crypto.randomUUID(), userId, now)
    ]);
    const { token } = await createSession(context2.env.DB, userId);
    return Response.json(
      { session: toPublicSession({ id: userId, email, full_name: name }) },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": sessionCookie(context2.request, token)
        }
      }
    );
  } catch (error3) {
    console.error("\xC9chec de cr\xE9ation du compte D1", error3);
    return Response.json({ error: "Impossible de cr\xE9er le compte." }, { status: 500 });
  }
}, "onRequestPost");
var onRequestGet2 = /* @__PURE__ */ __name2(async (context2) => {
  try {
    const session = await getAuthenticatedSession(context2.request, context2.env.DB);
    return Response.json(
      { session: session ? toPublicSession(session.user) : null },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error3) {
    console.error("\xC9chec de lecture de la session D1", error3);
    return Response.json({ error: "Impossible de v\xE9rifier la session." }, { status: 500 });
  }
}, "onRequestGet");
var ARTICLE_SECTIONS = /* @__PURE__ */ new Set([
  "economie",
  "environnement",
  "societe",
  "productions",
  "opinions",
  "chroniques",
  "reportages"
]);
var parseGallery = /* @__PURE__ */ __name2((gallery) => {
  if (Array.isArray(gallery)) return gallery;
  if (typeof gallery !== "string" || !gallery) return [];
  const parsed = JSON.parse(gallery);
  if (!Array.isArray(parsed)) throw new Error("Galerie d\u2019article invalide dans D1.");
  return parsed;
}, "parseGallery");
var getId = /* @__PURE__ */ __name2((request) => decodeURIComponent(new URL(request.url).pathname.split("/").pop() ?? ""), "getId");
var getArticle = /* @__PURE__ */ __name2(async (db, id) => {
  const { results = [] } = await db.prepare("SELECT * FROM articles WHERE id = ? AND is_deleted = 0 LIMIT 1").bind(id).all();
  return results[0] ?? null;
}, "getArticle");
var canEdit = /* @__PURE__ */ __name2((row, userId, role) => role === "chef" || row.author_id === userId, "canEdit");
var onRequestGet3 = /* @__PURE__ */ __name2(async (context2) => {
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const row = await getArticle(context2.env.DB, getId(context2.request));
    if (!row) return Response.json({ data: null });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Acc\xE8s \xE0 cet article interdit." }, { status: 403 });
    }
    return Response.json({ data: { ...row, gallery: parseGallery(row.gallery) } });
  } catch (error3) {
    console.error("\xC9chec de lecture de l\u2019article dans D1", error3);
    return Response.json({ error: "Impossible de charger l\u2019article." }, { status: 500 });
  }
}, "onRequestGet");
var onRequestPut3 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let body;
  try {
    const value = await context2.request.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return Response.json({ error: "Donn\xE9es d\u2019article invalides." }, { status: 400 });
    }
    body = value;
  } catch {
    return Response.json({ error: "Donn\xE9es JSON invalides." }, { status: 400 });
  }
  let article;
  try {
    const section = typeof body.section === "string" ? body.section : "";
    const status = body.status;
    const requiredText2 = /* @__PURE__ */ __name2((value, field, limit) => {
      if (typeof value !== "string" || !value.trim() || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    }, "requiredText");
    const optionalText2 = /* @__PURE__ */ __name2((value, field, limit) => {
      if (value === null || value === void 0 || value === "") return null;
      if (typeof value !== "string" || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    }, "optionalText");
    const gallery = body.gallery ?? [];
    if (!ARTICLE_SECTIONS.has(section) || status !== "draft" && status !== "published" || !Array.isArray(gallery) || gallery.length > 30 || JSON.stringify(gallery).length > 1e5) {
      throw new Error("Donn\xE9es d\u2019article invalides.");
    }
    article = {
      slug: requiredText2(body.slug, "slug", 120),
      section,
      title_fr: requiredText2(body.title_fr, "title_fr", 240),
      title_en: optionalText2(body.title_en, "title_en", 240),
      excerpt_fr: requiredText2(body.excerpt_fr, "excerpt_fr", 2e3),
      excerpt_en: optionalText2(body.excerpt_en, "excerpt_en", 2e3),
      body_fr: requiredText2(body.body_fr, "body_fr", 25e4),
      body_en: optionalText2(body.body_en, "body_en", 25e4),
      author: requiredText2(body.author, "author", 160),
      image_path: optionalText2(body.image_path, "image_path", 1e3),
      image_url: optionalText2(body.image_url, "image_url", 2e3),
      read_time: requiredText2(body.read_time, "read_time", 40),
      status,
      gallery
    };
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Donn\xE9es d\u2019article invalides." },
      { status: 400 }
    );
  }
  const id = getId(context2.request);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  try {
    const existing = await getArticle(context2.env.DB, id);
    if (!existing) return Response.json({ error: "Article introuvable." }, { status: 404 });
    if (!canEdit(existing, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Modification de cet article interdite." }, { status: 403 });
    }
    await context2.env.DB.prepare(
      `UPDATE articles SET
        slug = ?, section = ?, title_fr = ?, title_en = ?, excerpt_fr = ?, excerpt_en = ?,
        body_fr = ?, body_en = ?, author = ?, image_path = ?, image_url = ?, read_time = ?,
        status = ?, gallery = ?, updated_at = ?, published_at = ?
       WHERE id = ? AND is_deleted = 0`
    ).bind(
      article.slug,
      article.section,
      article.title_fr,
      article.title_en,
      article.excerpt_fr,
      article.excerpt_en,
      article.body_fr,
      article.body_en,
      article.author,
      article.image_path,
      article.image_url,
      article.read_time,
      article.status,
      JSON.stringify(article.gallery),
      now,
      article.status === "published" ? now : null,
      id
    ).run();
    const row = await getArticle(context2.env.DB, id);
    if (!row) return Response.json({ error: "Article introuvable." }, { status: 404 });
    return Response.json({ data: { ...row, gallery: parseGallery(row.gallery) } });
  } catch (error3) {
    console.error("\xC9chec de mise \xE0 jour de l\u2019article dans D1", error3);
    return Response.json({ error: "Impossible de modifier l\u2019article." }, { status: 500 });
  }
}, "onRequestPut");
var onRequestDelete2 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const id = getId(context2.request);
    const row = await getArticle(context2.env.DB, id);
    if (!row) return Response.json({ error: "Article introuvable." }, { status: 404 });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Suppression de cet article interdite." }, { status: 403 });
    }
    await context2.env.DB.prepare(
      "UPDATE articles SET is_deleted = 1, updated_at = ? WHERE id = ?"
    ).bind((/* @__PURE__ */ new Date()).toISOString(), id).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de suppression de l\u2019article dans D1", error3);
    return Response.json({ error: "Impossible de supprimer l\u2019article." }, { status: 500 });
  }
}, "onRequestDelete");
var getUserId = /* @__PURE__ */ __name2((request) => decodeURIComponent(new URL(request.url).pathname.split("/").pop() ?? ""), "getUserId");
var onRequestPut4 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireChiefEditor(context2);
  if (authorization instanceof Response) return authorization;
  let status;
  try {
    const body = await context2.request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Statut de r\xE9dacteur invalide." }, { status: 400 });
    }
    status = body.status;
  } catch {
    return Response.json({ error: "Donn\xE9es JSON invalides." }, { status: 400 });
  }
  if (status !== "pending" && status !== "approved" && status !== "blocked") {
    return Response.json({ error: "Statut de r\xE9dacteur invalide." }, { status: 400 });
  }
  try {
    const userId = getUserId(context2.request);
    const { results = [] } = await context2.env.DB.prepare(
      "SELECT user_id FROM editor_profiles WHERE user_id = ? LIMIT 1"
    ).bind(userId).all();
    if (results.length === 0) {
      return Response.json({ error: "R\xE9dacteur introuvable." }, { status: 404 });
    }
    await context2.env.DB.prepare(
      `UPDATE editor_profiles
       SET status = ?, approved_at = CASE WHEN ? = 'approved' THEN ? ELSE approved_at END
       WHERE user_id = ?`
    ).bind(status, status, (/* @__PURE__ */ new Date()).toISOString(), userId).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de mise \xE0 jour du profil r\xE9dacteur dans D1", error3);
    return Response.json({ error: "Impossible de modifier le r\xE9dacteur." }, { status: 500 });
  }
}, "onRequestPut");
var onRequestDelete3 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireChiefEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const userId = getUserId(context2.request);
    const { results = [] } = await context2.env.DB.prepare(
      "SELECT user_id FROM editor_profiles WHERE user_id = ? LIMIT 1"
    ).bind(userId).all();
    if (results.length === 0) {
      return Response.json({ error: "R\xE9dacteur introuvable." }, { status: 404 });
    }
    await context2.env.DB.prepare("DELETE FROM editor_profiles WHERE user_id = ?").bind(userId).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de suppression du profil r\xE9dacteur dans D1", error3);
    return Response.json({ error: "Impossible de supprimer le r\xE9dacteur." }, { status: 500 });
  }
}, "onRequestDelete");
var getId2 = /* @__PURE__ */ __name2((request) => decodeURIComponent(new URL(request.url).pathname.split("/").pop() ?? ""), "getId");
var getVideo = /* @__PURE__ */ __name2(async (db, id) => {
  const { results = [] } = await db.prepare("SELECT * FROM videos WHERE id = ? LIMIT 1").bind(id).all();
  return results[0] ?? null;
}, "getVideo");
var canEdit2 = /* @__PURE__ */ __name2((row, userId, role) => role === "chef" || row.author_id === userId, "canEdit");
var onRequestGet4 = /* @__PURE__ */ __name2(async (context2) => {
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const row = await getVideo(context2.env.DB, getId2(context2.request));
    if (!row) return Response.json({ data: null });
    if (!canEdit2(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Acc\xE8s \xE0 cette vid\xE9o interdit." }, { status: 403 });
    }
    return Response.json({ data: row });
  } catch (error3) {
    console.error("\xC9chec de lecture de la vid\xE9o dans D1", error3);
    return Response.json({ error: "Impossible de charger la vid\xE9o." }, { status: 500 });
  }
}, "onRequestGet");
var onRequestPut5 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let body;
  try {
    const value = await context2.request.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return Response.json({ error: "Donn\xE9es de vid\xE9o invalides." }, { status: 400 });
    }
    body = value;
  } catch {
    return Response.json({ error: "Donn\xE9es JSON invalides." }, { status: 400 });
  }
  let video;
  try {
    const youtubeId = typeof body.youtube_id === "string" ? body.youtube_id.trim() : "";
    const requiredText2 = /* @__PURE__ */ __name2((value, field, limit) => {
      if (typeof value !== "string" || !value.trim() || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    }, "requiredText");
    const optionalText2 = /* @__PURE__ */ __name2((value, field, limit) => {
      if (value === null || value === void 0 || value === "") return null;
      if (typeof value !== "string" || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    }, "optionalText");
    const date = typeof body.published_at === "string" ? new Date(body.published_at) : /* @__PURE__ */ new Date();
    if (!/^[A-Za-z0-9_-]{11}$/.test(youtubeId) || body.status !== "draft" && body.status !== "published" || Number.isNaN(date.getTime())) {
      throw new Error("Donn\xE9es de vid\xE9o invalides.");
    }
    video = {
      youtube_id: youtubeId,
      youtube_url: optionalText2(body.youtube_url, "youtube_url", 2e3) ?? `https://www.youtube.com/watch?v=${youtubeId}`,
      title_fr: requiredText2(body.title_fr, "title_fr", 240),
      title_en: optionalText2(body.title_en, "title_en", 240),
      description_fr: optionalText2(body.description_fr, "description_fr", 2e4) ?? "",
      description_en: optionalText2(body.description_en, "description_en", 2e4),
      author: optionalText2(body.author, "author", 160) ?? "",
      status: body.status,
      published_at: date.toISOString()
    };
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Donn\xE9es de vid\xE9o invalides." },
      { status: 400 }
    );
  }
  try {
    const id = getId2(context2.request);
    const existing = await getVideo(context2.env.DB, id);
    if (!existing) return Response.json({ error: "Vid\xE9o introuvable." }, { status: 404 });
    if (!canEdit2(existing, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Modification de cette vid\xE9o interdite." }, { status: 403 });
    }
    await context2.env.DB.prepare(
      `UPDATE videos SET youtube_id = ?, youtube_url = ?, title_fr = ?, title_en = ?,
        description_fr = ?, description_en = ?, author = ?, status = ?, published_at = ?,
        updated_at = ? WHERE id = ?`
    ).bind(
      video.youtube_id,
      video.youtube_url,
      video.title_fr,
      video.title_en,
      video.description_fr,
      video.description_en,
      video.author,
      video.status,
      video.published_at,
      (/* @__PURE__ */ new Date()).toISOString(),
      id
    ).run();
    const row = await getVideo(context2.env.DB, id);
    if (!row) return Response.json({ error: "Vid\xE9o introuvable." }, { status: 404 });
    return Response.json({ data: row });
  } catch (error3) {
    console.error("\xC9chec de mise \xE0 jour de la vid\xE9o dans D1", error3);
    return Response.json({ error: "Impossible de modifier la vid\xE9o." }, { status: 500 });
  }
}, "onRequestPut");
var onRequestDelete4 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const id = getId2(context2.request);
    const row = await getVideo(context2.env.DB, id);
    if (!row) return Response.json({ error: "Vid\xE9o introuvable." }, { status: 404 });
    if (!canEdit2(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: "Suppression de cette vid\xE9o interdite." }, { status: 403 });
    }
    await context2.env.DB.prepare("DELETE FROM videos WHERE id = ?").bind(id).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de suppression de la vid\xE9o dans D1", error3);
    return Response.json({ error: "Impossible de supprimer la vid\xE9o." }, { status: 500 });
  }
}, "onRequestDelete");
var onRequestGet5 = /* @__PURE__ */ __name2(async (context2) => {
  try {
    const [pageResult, blocksResult] = await Promise.all([
      context2.env.DB.prepare("SELECT * FROM about_page WHERE id = 1").all(),
      context2.env.DB.prepare(
        "SELECT * FROM about_blocks ORDER BY kind ASC, sort_order ASC"
      ).all()
    ]);
    return Response.json({
      page: pageResult.results?.[0] ?? null,
      blocks: blocksResult.results ?? []
    });
  } catch (error3) {
    console.error("\xC9chec de lecture du contenu \xC0 propos dans D1", error3);
    return Response.json({ error: "Impossible de charger le contenu du site." }, { status: 500 });
  }
}, "onRequestGet");
var ARTICLE_SECTIONS2 = /* @__PURE__ */ new Set([
  "economie",
  "environnement",
  "societe",
  "productions",
  "opinions",
  "chroniques",
  "reportages"
]);
var parseGallery2 = /* @__PURE__ */ __name2((gallery) => {
  if (Array.isArray(gallery)) return gallery;
  if (typeof gallery !== "string" || !gallery) return [];
  const parsed = JSON.parse(gallery);
  if (!Array.isArray(parsed)) throw new Error("Galerie d\u2019article invalide dans D1.");
  return parsed;
}, "parseGallery");
var onRequestGet6 = /* @__PURE__ */ __name2(async (context2) => {
  const url = new URL(context2.request.url);
  const editorMode = url.searchParams.get("editor") === "true";
  let editorId = null;
  let isChief = false;
  if (editorMode) {
    const authorization = await requireApprovedEditor(context2);
    if (authorization instanceof Response) return authorization;
    editorId = authorization.user.id;
    isChief = authorization.profile.role === "chef";
  }
  const section = url.searchParams.get("section");
  const slug = url.searchParams.get("slug")?.trim();
  const search = url.searchParams.get("search")?.trim().slice(0, 100);
  const requestedLimit = Number.parseInt(url.searchParams.get("limit") ?? "80", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(requestedLimit, editorMode ? 200 : 80)) : editorMode ? 200 : 80;
  if (!editorMode && section && !ARTICLE_SECTIONS2.has(section)) {
    return Response.json({ error: "Section d\u2019article invalide." }, { status: 400 });
  }
  const conditions = editorMode ? ["is_deleted = 0"] : ["status = 'published'", "is_deleted = 0"];
  const values = [];
  if (editorMode && !isChief) {
    conditions.push("author_id = ?");
    values.push(editorId ?? "");
  }
  if (section) {
    conditions.push("section = ?");
    values.push(section);
  }
  if (slug) {
    conditions.push("slug = ?");
    values.push(slug);
  }
  if (search) {
    const pattern = `%${search.replace(/[%_]/g, "\\$&")}%`;
    conditions.push(
      "(title_fr LIKE ? ESCAPE '\\' COLLATE NOCASE OR title_en LIKE ? ESCAPE '\\' COLLATE NOCASE OR excerpt_fr LIKE ? ESCAPE '\\' COLLATE NOCASE OR excerpt_en LIKE ? ESCAPE '\\' COLLATE NOCASE OR author LIKE ? ESCAPE '\\' COLLATE NOCASE)"
    );
    values.push(pattern, pattern, pattern, pattern, pattern);
  }
  try {
    const orderBy = editorMode ? "updated_at DESC, created_at DESC" : "published_at DESC, created_at DESC";
    const { results = [] } = await context2.env.DB.prepare(
      `SELECT * FROM articles
       WHERE ${conditions.join(" AND ")}
       ORDER BY ${orderBy}
       LIMIT ?`
    ).bind(...values, limit).all();
    return Response.json({
      data: results.map((row) => ({
        ...row,
        gallery: parseGallery2(row.gallery)
      }))
    });
  } catch (error3) {
    console.error("\xC9chec de lecture des articles dans D1", error3);
    return Response.json({ error: "Impossible de charger les articles." }, { status: 500 });
  }
}, "onRequestGet");
var isRecord3 = /* @__PURE__ */ __name2((value) => typeof value === "object" && value !== null && !Array.isArray(value), "isRecord");
var optionalText = /* @__PURE__ */ __name2((value, field, maxLength) => {
  if (value === null || value === void 0 || value === "") return null;
  if (typeof value !== "string" || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value;
}, "optionalText");
var requiredText = /* @__PURE__ */ __name2((value, field, maxLength) => {
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value.trim();
}, "requiredText");
var parseArticleInput = /* @__PURE__ */ __name2((body) => {
  if (!isRecord3(body)) throw new Error("Donn\xE9es d\u2019article invalides.");
  const section = requiredText(body.section, "section", 32);
  const status = body.status;
  if (!ARTICLE_SECTIONS2.has(section)) throw new Error("Section d\u2019article invalide.");
  if (status !== "draft" && status !== "published") {
    throw new Error("Statut d\u2019article invalide.");
  }
  const gallery = body.gallery ?? [];
  if (!Array.isArray(gallery) || gallery.length > 30 || JSON.stringify(gallery).length > 1e5) {
    throw new Error("Galerie d\u2019article invalide.");
  }
  return {
    slug: requiredText(body.slug, "slug", 120),
    section,
    title_fr: requiredText(body.title_fr, "title_fr", 240),
    title_en: optionalText(body.title_en, "title_en", 240),
    excerpt_fr: requiredText(body.excerpt_fr, "excerpt_fr", 2e3),
    excerpt_en: optionalText(body.excerpt_en, "excerpt_en", 2e3),
    body_fr: requiredText(body.body_fr, "body_fr", 25e4),
    body_en: optionalText(body.body_en, "body_en", 25e4),
    author: requiredText(body.author, "author", 160),
    image_path: optionalText(body.image_path, "image_path", 1e3),
    image_url: optionalText(body.image_url, "image_url", 2e3),
    read_time: requiredText(body.read_time, "read_time", 40),
    status,
    gallery
  };
}, "parseArticleInput");
var getArticleRow = /* @__PURE__ */ __name2(async (db, id) => {
  const { results = [] } = await db.prepare("SELECT * FROM articles WHERE id = ? AND is_deleted = 0 LIMIT 1").bind(id).all();
  return results[0] ?? null;
}, "getArticleRow");
var onRequestPost4 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let article;
  try {
    article = parseArticleInput(await context2.request.json());
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Donn\xE9es d\u2019article invalides." },
      { status: 400 }
    );
  }
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const publishedAt = article.status === "published" ? now : null;
  try {
    await context2.env.DB.prepare(
      `INSERT INTO articles (
        id, slug, section, title_fr, title_en, excerpt_fr, excerpt_en,
        body_fr, body_en, author, image_path, image_url, read_time, status,
        gallery, author_id, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      id,
      article.slug,
      article.section,
      article.title_fr,
      article.title_en,
      article.excerpt_fr,
      article.excerpt_en,
      article.body_fr,
      article.body_en,
      article.author,
      article.image_path,
      article.image_url,
      article.read_time,
      article.status,
      JSON.stringify(article.gallery),
      authorization.user.id,
      now,
      now,
      publishedAt
    ).run();
    const row = await getArticleRow(context2.env.DB, id);
    if (!row) throw new Error("Article cr\xE9\xE9 mais impossible \xE0 relire.");
    return Response.json(
      { data: { ...row, gallery: parseGallery2(row.gallery) } },
      { status: 201 }
    );
  } catch (error3) {
    console.error("\xC9chec de cr\xE9ation de l\u2019article dans D1", error3);
    return Response.json({ error: "Impossible de cr\xE9er l\u2019article." }, { status: 500 });
  }
}, "onRequestPost");
var onRequestGet7 = /* @__PURE__ */ __name2(async (context2) => {
  const authorization = await requireChiefEditor(context2);
  if (authorization instanceof Response) return authorization;
  try {
    const { results = [] } = await context2.env.DB.prepare(
      `SELECT user_id, email, full_name, role, status, created_at, approved_at
       FROM editor_profiles ORDER BY created_at DESC`
    ).all();
    return Response.json({ data: results });
  } catch (error3) {
    console.error("\xC9chec de lecture des profils r\xE9dacteurs dans D1", error3);
    return Response.json({ error: "Impossible de charger les r\xE9dacteurs." }, { status: 500 });
  }
}, "onRequestGet");
var onRequestPost5 = /* @__PURE__ */ __name2(async (context2) => {
  let body;
  try {
    body = await context2.request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Adresse e-mail invalide" }, { status: 400 });
  }
  const emailValue = body.email;
  const email = typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Adresse e-mail invalide" }, { status: 400 });
  }
  try {
    await context2.env.DB.prepare(
      `INSERT INTO newsletter_subscriptions (id, email, status, frequency, interests)
       VALUES (?, ?, 'active', 'weekly', '[]')
       ON CONFLICT(email) DO UPDATE SET status = 'active', unsubscribed_at = NULL`
    ).bind(crypto.randomUUID(), email).run();
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de l\u2019inscription \xE0 l\u2019infolettre dans D1", error3);
    return Response.json(
      { error: "Erreur lors de l\u2019inscription \xE0 l\u2019infolettre" },
      { status: 500 }
    );
  }
}, "onRequestPost");
var MAX_FILE_SIZE = 5 * 1024 * 1024;
var FILE_TYPES = {
  "image/jpeg": {
    extension: "jpg",
    signature: /* @__PURE__ */ __name2((bytes) => bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255, "signature")
  },
  "image/png": {
    extension: "png",
    signature: /* @__PURE__ */ __name2((bytes) => bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10, "signature")
  },
  "image/webp": {
    extension: "webp",
    signature: /* @__PURE__ */ __name2((bytes) => String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP", "signature")
  }
};
var ALLOWED_FOLDERS = /* @__PURE__ */ new Set([
  "articles/covers",
  "articles/gallery",
  "about/header",
  "about/team",
  "about/donate"
]);
var errorResponse = /* @__PURE__ */ __name2((error3, status) => Response.json({ error: error3 }, { status }), "errorResponse");
var mediaUrl = /* @__PURE__ */ __name2((env2, key) => `${(env2.PUBLIC_MEDIA_URL || "https://media.sauvagri.com").replace(/\/$/, "")}/${key}`, "mediaUrl");
var isAllowedR2Key = /* @__PURE__ */ __name2((key) => /^r2:(articles\/covers|articles\/gallery|about\/header|about\/team|about\/donate)\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(
  key
), "isAllowedR2Key");
var onRequestPost6 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return errorResponse("Origine de requ\xEAte invalide.", 403);
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let form;
  try {
    form = await context2.request.formData();
  } catch {
    return errorResponse("Formulaire invalide.", 400);
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!(file instanceof File) || typeof folder !== "string" || !ALLOWED_FOLDERS.has(folder)) {
    return errorResponse("Fichier ou dossier invalide.", 400);
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return errorResponse("Image vide ou trop volumineuse (maximum 5 Mo).", 413);
  }
  const fileType = FILE_TYPES[file.type];
  if (!fileType) return errorResponse("Format accept\xE9 : JPEG, PNG ou WebP.", 415);
  const imageData = await file.arrayBuffer();
  if (!fileType.signature(new Uint8Array(imageData))) {
    return errorResponse("Le contenu ne correspond pas au format annonc\xE9.", 415);
  }
  const key = `${folder}/${crypto.randomUUID()}.${fileType.extension}`;
  try {
    await context2.env.BUCKET.put(key, imageData, {
      httpMetadata: { contentType: file.type }
    });
  } catch (error3) {
    console.error("\xC9chec de l\u2019upload R2", error3);
    return errorResponse("\xC9chec de l\u2019upload.", 500);
  }
  return Response.json({ key: `r2:${key}`, url: mediaUrl(context2.env, key) });
}, "onRequestPost");
var onRequestDelete5 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return errorResponse("Origine de requ\xEAte invalide.", 403);
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  const key = new URL(context2.request.url).searchParams.get("key") ?? "";
  if (!isAllowedR2Key(key)) return errorResponse("Cl\xE9 R2 invalide.", 400);
  try {
    await context2.env.BUCKET.delete(key.slice(3));
    return Response.json({ success: true });
  } catch (error3) {
    console.error("\xC9chec de suppression R2", error3);
    return errorResponse("\xC9chec de suppression du fichier.", 500);
  }
}, "onRequestDelete");
var onRequestGet8 = /* @__PURE__ */ __name2(async (context2) => {
  try {
    const url = new URL(context2.request.url);
    const editorMode = url.searchParams.get("editor") === "true";
    let editorId = null;
    let isChief = false;
    if (editorMode) {
      const authorization = await requireApprovedEditor(context2);
      if (authorization instanceof Response) return authorization;
      editorId = authorization.user.id;
      isChief = authorization.profile.role === "chef";
    }
    const conditions = editorMode ? [] : ["status = 'published'"];
    const values = [];
    if (editorMode && !isChief) {
      conditions.push("author_id = ?");
      values.push(editorId ?? "");
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = editorMode ? "updated_at DESC" : "published_at DESC";
    const { results = [] } = await context2.env.DB.prepare(
      `SELECT * FROM videos ${where} ORDER BY ${orderBy} LIMIT 200`
    ).bind(...values).all();
    return Response.json({ data: results });
  } catch (error3) {
    console.error("\xC9chec de lecture des vid\xE9os dans D1", error3);
    return Response.json({ error: "Impossible de charger les vid\xE9os." }, { status: 500 });
  }
}, "onRequestGet");
var isRecord4 = /* @__PURE__ */ __name2((value) => typeof value === "object" && value !== null && !Array.isArray(value), "isRecord");
var parseVideoInput = /* @__PURE__ */ __name2((body) => {
  if (!isRecord4(body)) throw new Error("Donn\xE9es de vid\xE9o invalides.");
  const youtubeId = typeof body.youtube_id === "string" ? body.youtube_id.trim() : "";
  if (!/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) throw new Error("Identifiant YouTube invalide.");
  const text = /* @__PURE__ */ __name2((value, field, limit, optional = false) => {
    if (optional && (value === null || value === void 0 || value === "")) return null;
    if (typeof value !== "string" || !optional && !value.trim() || value.length > limit) {
      throw new Error(`Champ ${field} invalide.`);
    }
    return value.trim();
  }, "text");
  if (body.status !== "draft" && body.status !== "published") {
    throw new Error("Statut de vid\xE9o invalide.");
  }
  const publishedAt = typeof body.published_at === "string" ? new Date(body.published_at) : /* @__PURE__ */ new Date();
  if (Number.isNaN(publishedAt.getTime())) throw new Error("Date de publication invalide.");
  return {
    youtube_id: youtubeId,
    youtube_url: text(body.youtube_url, "youtube_url", 2e3, true) ?? `https://www.youtube.com/watch?v=${youtubeId}`,
    title_fr: text(body.title_fr, "title_fr", 240),
    title_en: text(body.title_en, "title_en", 240, true),
    description_fr: text(body.description_fr, "description_fr", 2e4, true) ?? "",
    description_en: text(body.description_en, "description_en", 2e4, true),
    author: text(body.author, "author", 160, true) ?? "",
    status: body.status,
    published_at: publishedAt.toISOString()
  };
}, "parseVideoInput");
var getVideo2 = /* @__PURE__ */ __name2(async (db, id) => {
  const { results = [] } = await db.prepare("SELECT * FROM videos WHERE id = ? LIMIT 1").bind(id).all();
  return results[0] ?? null;
}, "getVideo");
var onRequestPost7 = /* @__PURE__ */ __name2(async (context2) => {
  if (!isSameOriginRequest(context2.request)) {
    return Response.json({ error: "Origine de requ\xEAte invalide." }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context2);
  if (authorization instanceof Response) return authorization;
  let video;
  try {
    video = parseVideoInput(await context2.request.json());
  } catch (error3) {
    return Response.json(
      { error: error3 instanceof Error ? error3.message : "Donn\xE9es de vid\xE9o invalides." },
      { status: 400 }
    );
  }
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  try {
    await context2.env.DB.prepare(
      `INSERT INTO videos (
        id, youtube_id, youtube_url, title_fr, title_en, description_fr,
        description_en, author, status, published_at, author_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      id,
      video.youtube_id,
      video.youtube_url,
      video.title_fr,
      video.title_en,
      video.description_fr,
      video.description_en,
      video.author,
      video.status,
      video.published_at,
      authorization.user.id,
      now,
      now
    ).run();
    const row = await getVideo2(context2.env.DB, id);
    if (!row) throw new Error("Vid\xE9o cr\xE9\xE9e mais impossible \xE0 relire.");
    return Response.json({ data: row }, { status: 201 });
  } catch (error3) {
    console.error("\xC9chec de cr\xE9ation de la vid\xE9o dans D1", error3);
    return Response.json({ error: "Impossible de cr\xE9er la vid\xE9o." }, { status: 500 });
  }
}, "onRequestPost");
var CHANNEL_ID = "UCzjU0NDzPfspYj5IoA4vjDw";
var FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
var json = /* @__PURE__ */ __name2((payload, status = 200) => Response.json(payload, { status }), "json");
var decodeEntities = /* @__PURE__ */ __name2((value) => value.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim(), "decodeEntities");
var extractYoutubeId = /* @__PURE__ */ __name2((input) => {
  const value = input.trim();
  if (!value) return "";
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/
  ];
  for (const pattern of patterns) {
    const match2 = value.match(pattern);
    if (match2) return match2[1];
  }
  return /^[A-Za-z0-9_-]{11}$/.test(value) ? value : "";
}, "extractYoutubeId");
var pickFeedField = /* @__PURE__ */ __name2((block, tag) => {
  const match2 = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!match2) return "";
  const raw = match2[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "");
  return decodeEntities(raw);
}, "pickFeedField");
var fromChannelFeed = /* @__PURE__ */ __name2(async (youtubeId) => {
  try {
    const response = await fetch(FEED_URL, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/atom+xml,application/xml,text/xml" }
    });
    if (!response.ok) return null;
    const xml = await response.text();
    const entries = xml.split("<entry>").slice(1);
    const block = entries.map((chunk) => chunk.split("</entry>")[0]).find((chunk) => chunk.includes(`<yt:videoId>${youtubeId}</yt:videoId>`));
    if (!block) return null;
    return {
      title: pickFeedField(block, "title"),
      description: pickFeedField(block, "media:description"),
      publishedAt: pickFeedField(block, "published")
    };
  } catch {
    return null;
  }
}, "fromChannelFeed");
var readMeta = /* @__PURE__ */ __name2((html, attribute, name) => {
  const pattern = new RegExp(`<meta[^>]+${attribute}="${name}"[^>]+content="([^"]*)"`, "i");
  const reversed = new RegExp(`<meta[^>]+content="([^"]*)"[^>]+${attribute}="${name}"`, "i");
  const match2 = html.match(pattern) || html.match(reversed);
  return match2 ? decodeEntities(match2[1]) : "";
}, "readMeta");
var readJsonString = /* @__PURE__ */ __name2((html, key) => {
  const pattern = new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`);
  const match2 = html.match(pattern);
  if (!match2) return "";
  try {
    return JSON.parse(`"${match2[1]}"`).trim();
  } catch {
    return match2[1].trim();
  }
}, "readJsonString");
var onRequestPost8 = /* @__PURE__ */ __name2(async (context2) => {
  let body;
  try {
    body = await context2.request.json();
  } catch {
    return json({ error: "Corps JSON invalide." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Lien YouTube invalide." }, 400);
  }
  const sourceUrl = body.url;
  const youtubeId = typeof sourceUrl === "string" ? extractYoutubeId(sourceUrl) : "";
  if (!youtubeId) {
    return json(
      { error: "Lien YouTube invalide. Collez une adresse de type https://youtu.be/xxxxxxxxxxx." },
      400
    );
  }
  const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
  let title2 = "";
  let description = "";
  let publishedAt = "";
  let thumbnail = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
  try {
    const oembedResponse = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      { headers: { "User-Agent": USER_AGENT } }
    );
    if (oembedResponse.ok) {
      const oembed = await oembedResponse.json();
      if (oembed.title) title2 = oembed.title.trim();
      if (oembed.thumbnail_url) thumbnail = oembed.thumbnail_url;
    }
  } catch {
  }
  try {
    const pageResponse = await fetch(
      `https://www.youtube.com/watch?v=${youtubeId}&hl=en&bpctr=9999999999&has_verified=1`,
      {
        headers: {
          "User-Agent": USER_AGENT,
          "Accept-Language": "en-US,en;q=0.9",
          Cookie: "CONSENT=YES+cb; SOCS=CAI"
        }
      }
    );
    if (pageResponse.ok) {
      const html = await pageResponse.text();
      publishedAt = readJsonString(html, "publishDate") || readJsonString(html, "uploadDate") || readMeta(html, "itemprop", "datePublished") || readMeta(html, "property", "article:published_time");
      if (!description) description = readJsonString(html, "shortDescription");
      if (!title2) title2 = readMeta(html, "property", "og:title") || readMeta(html, "name", "title");
    }
  } catch {
  }
  if (!title2 || !publishedAt || !description) {
    const feed = await fromChannelFeed(youtubeId);
    if (feed) {
      if (!title2) title2 = feed.title;
      if (!description) description = feed.description;
      if (!publishedAt) publishedAt = feed.publishedAt;
    }
  }
  if (!title2) {
    return json(
      {
        error: "Impossible de lire les informations de cette vid\xE9o. V\xE9rifiez que le lien est public, puis r\xE9essayez."
      },
      422
    );
  }
  return json({
    youtubeId,
    youtubeUrl: watchUrl,
    title: title2,
    description: description.slice(0, 2e3),
    publishedAt,
    thumbnail
  });
}, "onRequestPost");
var routes = [
  {
    routePath: "/api/about/blocks",
    mountPath: "/api/about",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete]
  },
  {
    routePath: "/api/about/blocks",
    mountPath: "/api/about",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut]
  },
  {
    routePath: "/api/about/page",
    mountPath: "/api/about",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut2]
  },
  {
    routePath: "/api/auth/editor-session",
    mountPath: "/api/auth",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/auth/login",
    mountPath: "/api/auth",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/auth/logout",
    mountPath: "/api/auth",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/auth/register",
    mountPath: "/api/auth",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/auth/session",
    mountPath: "/api/auth",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/articles/:id",
    mountPath: "/api/articles",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete2]
  },
  {
    routePath: "/api/articles/:id",
    mountPath: "/api/articles",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/articles/:id",
    mountPath: "/api/articles",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut3]
  },
  {
    routePath: "/api/editors/:userId",
    mountPath: "/api/editors",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete3]
  },
  {
    routePath: "/api/editors/:userId",
    mountPath: "/api/editors",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut4]
  },
  {
    routePath: "/api/videos/:id",
    mountPath: "/api/videos",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete4]
  },
  {
    routePath: "/api/videos/:id",
    mountPath: "/api/videos",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/videos/:id",
    mountPath: "/api/videos",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut5]
  },
  {
    routePath: "/api/about",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/articles",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  },
  {
    routePath: "/api/articles",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/editors",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet7]
  },
  {
    routePath: "/api/newsletter",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/upload",
    mountPath: "/api",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete5]
  },
  {
    routePath: "/api/upload",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost6]
  },
  {
    routePath: "/api/videos",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet8]
  },
  {
    routePath: "/api/videos",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost7]
  },
  {
    routePath: "/api/youtube-video-info",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost8]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count3 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count3--;
          if (count3 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count3++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count3)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError(e);
    const body = JSON.stringify(error3);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError2(e);
    const body = JSON.stringify(error3);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-SRJqkk/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env2, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-SRJqkk/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.8270436548275787.js.map
