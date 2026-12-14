#!/usr/bin/env node
/**
 * Headless-Chrome (CDP) visual + functional verification for the local
 * production build. Captures screenshots and collects console/exception/
 * WebGL/overflow evidence. Writes production/screenshots/verification.json.
 *
 * Usage: node scripts/verify-visual.mjs [baseUrl] [debugPort]
 */
import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const baseUrl = process.argv[2] ?? "http://localhost:3100";
const debugPort = Number(process.argv[3] ?? 9333);
const outDir = join(process.cwd(), "production", "screenshots");

const CHROME_CANDIDATES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];

// The nine acceptance widths required by the final visual regression
// (320 / 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920).
const VIEWPORTS = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "laptop-1024", width: 1024, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-320", width: 320, height: 720 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function findChrome() {
  const { existsSync } = await import("node:fs");
  for (const path of CHROME_CANDIDATES) if (existsSync(path)) return path;
  throw new Error("No Chrome/Edge binary found.");
}

async function waitForDevtools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return await res.json();
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error("DevTools endpoint did not become ready.");
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.listeners = [];
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message));
        } else {
          resolve(msg.result);
        }
      } else if (msg.method) {
        this.listeners.forEach((fn) => fn(msg));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(fn) {
    this.listeners.push(fn);
  }
}

async function openPageSession(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {
    method: "PUT",
  });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  return new Cdp(ws);
}

const AUDIT_EXPRESSION = `(() => {
  const canvas = document.querySelector('.salon-scene canvas');
  let webgl = 'no-canvas';
  if (canvas) {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    webgl = gl ? 'context-present' : 'no-context';
  }
  const images = Array.from(document.images);
  const brokenImages = images.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
  const de = document.documentElement;
  return {
    title: document.title,
    h1: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent.trim().slice(0, 90)),
    canvas: canvas ? { w: canvas.width, h: canvas.height, cssW: canvas.clientWidth, cssH: canvas.clientHeight } : null,
    webgl,
    sceneState: document.querySelector('.salon-scene')?.getAttribute('data-scene-status') ?? null,
    sceneStatus: (document.querySelector('.salon-scene-status')?.textContent ?? '').trim(),
    overflow: de.scrollWidth - window.innerWidth,
    imageCount: images.length,
    brokenImages,
    bookingSubmitDisabled: document.querySelector('.booking-submit')?.disabled ?? null,
    bookingError: (document.querySelector('.booking-error')?.textContent ?? '').trim() || null,
  };
})()`;

// A genuinely resolved scene: the frame was drawn, or WebGL is unusable.
// `timeout` is NOT treated as resolved on its own — under software rendering
// (SwiftShader) the first frame can legitimately land after the component's
// own budget, and a capture-timing race must not be reported as a failure.
const RESOLVED_SCENE_STATES = new Set(["ready", "fallback", "webgl-failed"]);
const SCENE_DEADLINE_MS = 30000; // total patience for a real first frame
const TIMEOUT_GRACE_MS = 10000; // extra wait for `ready` after a soft timeout

/** Map the scene's own lifecycle state to the required test classification. */
function classifyScene(sceneState) {
  switch (sceneState) {
    case "ready":
      return "READY";
    case "fallback":
      return "FALLBACK";
    case "webgl-failed":
      return "WEBGL_FAILED";
    case "timeout":
      return "TIMEOUT";
    case "booting":
      return "BOOTING";
    case null:
    case undefined:
      return "NOT_APPLICABLE";
    default:
      return "NOT_APPLICABLE";
  }
}

async function readSceneState(cdp) {
  const res = await cdp.send("Runtime.evaluate", {
    expression:
      "document.querySelector('.salon-scene')?.getAttribute('data-scene-status') ?? null",
    returnByValue: true,
  });
  return res.result.value ?? null;
}

/**
 * Wait for a real scene-ready signal rather than a fixed delay. A mounted
 * canvas is not treated as proof of a render — only the scene's own resolved
 * state counts. A soft `timeout` does not end the wait immediately: a slow
 * software-rendered frame may still arrive, and that must not be reported as a
 * rendering failure. Pages without a hero resolve immediately to null.
 */
async function waitForSceneState(cdp, expectScene) {
  const start = Date.now();
  let firstTimeoutAt = null;
  let state = await readSceneState(cdp);

  while (true) {
    if (state && RESOLVED_SCENE_STATES.has(state)) return state;
    if (!expectScene && (state === null || state === undefined)) return null;

    if (state === "timeout") {
      if (firstTimeoutAt === null) firstTimeoutAt = Date.now();
      else if (Date.now() - firstTimeoutAt > TIMEOUT_GRACE_MS) return state;
    }

    if (Date.now() - start > SCENE_DEADLINE_MS) return state;

    await sleep(300);
    state = await readSceneState(cdp);
  }
}

async function run() {
  await mkdir(outDir, { recursive: true });
  const chromePath = await findChrome();
  const userDataDir = join(tmpdir(), `velvet-verify-${Date.now()}`);
  const chrome = spawn(chromePath, [
    "--headless=new",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--hide-scrollbars",
    "--window-size=1440,900",
    "about:blank",
  ], { stdio: "ignore" });

  const report = { baseUrl, generatedAt: new Date().toISOString(), pages: [], console: {} };

  try {
    await waitForDevtools(debugPort);

    for (const vp of VIEWPORTS) {
      const cdp = await openPageSession(debugPort);
      const consoleMessages = [];
      const exceptions = [];
      const failedRequests = [];
      const cspViolations = [];
      cdp.on((msg) => {
        if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
          consoleMessages.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(" "));
        }
        if (msg.method === "Runtime.exceptionThrown") {
          exceptions.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
        }
        if (msg.method === "Log.entryAdded") {
          const text = msg.params.entry.text ?? "";
          // Any CSP directive violation, at any level. Report-Only violations
          // do not block the resource, so they must be observed explicitly
          // before the policy could be switched to enforcement.
          if (/content security policy/i.test(text)) {
            cspViolations.push({
              text,
              url: msg.params.entry.url ?? null,
              lineNumber: msg.params.entry.lineNumber ?? null,
              stackTrace: (msg.params.entry.stackTrace?.callFrames ?? [])
                .slice(0, 4)
                .map((f) => `${f.functionName || "(anon)"} @ ${f.url}:${f.lineNumber}`),
            });
          }
          if (msg.params.entry.level === "error") consoleMessages.push(`[log] ${text}`);
        }
        if (msg.method === "Network.loadingFailed" && !msg.params.canceled) {
          failedRequests.push(msg.params.errorText);
        }
      });

      await cdp.send("Page.enable");
      await cdp.send("Runtime.enable");
      await cdp.send("Log.enable");
      await cdp.send("Network.enable");
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width <= 480,
      });

      const loaded = new Promise((resolve) => {
        cdp.on((msg) => msg.method === "Page.loadEventFired" && resolve());
      });
      await cdp.send("Page.navigate", { url: `${baseUrl}/` });
      await Promise.race([loaded, sleep(12000)]);
      // Wait for the scene's own ready/fallback/timeout signal, not a fixed delay.
      await waitForSceneState(cdp, true);
      await sleep(600); // let the poster/last frame settle before capture

      const audit = await cdp.send("Runtime.evaluate", {
        expression: AUDIT_EXPRESSION,
        returnByValue: true,
      });
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      const file = join(outDir, `home-${vp.name}.png`);
      await writeFile(file, Buffer.from(shot.data, "base64"));

      report.pages.push({
        viewport: vp,
        screenshot: `production/screenshots/home-${vp.name}.png`,
        // Classify from the state actually present at capture time so the
        // recorded classification always matches what was screenshotted.
        sceneClassification: classifyScene(audit.result.value.sceneState),
        audit: audit.result.value,
        consoleErrors: consoleMessages,
        exceptions,
        failedRequests,
        cspViolations,
      });
      report.console[vp.name] = consoleMessages.length + exceptions.length + failedRequests.length;
      cdp.ws.close();
    }

    // Reduced-motion pass at desktop width.
    {
      const cdp = await openPageSession(debugPort);
      await cdp.send("Page.enable");
      await cdp.send("Runtime.enable");
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      const loaded = new Promise((resolve) => cdp.on((m) => m.method === "Page.loadEventFired" && resolve()));
      await cdp.send("Page.navigate", { url: `${baseUrl}/` });
      await Promise.race([loaded, sleep(12000)]);
      await waitForSceneState(cdp, true);
      await sleep(600);
      const audit = await cdp.send("Runtime.evaluate", { expression: AUDIT_EXPRESSION, returnByValue: true });
      const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
      await writeFile(join(outDir, "home-reduced-motion-1440.png"), Buffer.from(shot.data, "base64"));
      report.pages.push({ viewport: { name: "reduced-motion-1440", width: 1440, height: 900, reducedMotion: true }, sceneClassification: classifyScene(audit.result.value.sceneState), screenshot: "production/screenshots/home-reduced-motion-1440.png", audit: audit.result.value });
      cdp.ws.close();
    }

    // Secondary pages: overflow + booking graceful state.
    for (const [path, name, width] of [["/services", "services-1440", 1440], ["/gallery", "gallery-390", 390], ["/booking", "booking-1440", 1440], ["/about", "about-320", 320]]) {
      const cdp = await openPageSession(debugPort);
      await cdp.send("Page.enable");
      await cdp.send("Runtime.enable");
      await cdp.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width <= 480 });
      const loaded = new Promise((resolve) => cdp.on((m) => m.method === "Page.loadEventFired" && resolve()));
      await cdp.send("Page.navigate", { url: `${baseUrl}${path}` });
      await Promise.race([loaded, sleep(12000)]);
      await waitForSceneState(cdp, false);
      await sleep(1200);
      const audit = await cdp.send("Runtime.evaluate", { expression: AUDIT_EXPRESSION, returnByValue: true });
      const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
      await writeFile(join(outDir, `${name}.png`), Buffer.from(shot.data, "base64"));
      report.pages.push({ viewport: { name, width, height: 900 }, path, sceneClassification: classifyScene(audit.result.value.sceneState), screenshot: `production/screenshots/${name}.png`, audit: audit.result.value });
      cdp.ws.close();
    }

    await writeFile(join(outDir, "verification.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    chrome.kill();
    await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

run().catch((error) => {
  console.error("Verification failed:", error.message);
  process.exit(1);
});
