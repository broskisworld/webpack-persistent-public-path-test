/* Must be the FIRST import of the entry point.
 * Captures the bundle URL while document.currentScript is still valid,
 * persists it on window, and pins __webpack_public_path__ so every later
 * chunk import survives the src being stripped by the host page. */
const FALLBACK = "http://localhost:8091/cdn/";

function dirOf(src) {
  return src.slice(0, src.lastIndexOf("/") + 1);
}

function detect() {
  // 1. already persisted (by us on a previous eval, or by the embed snippet)
  if (window.__widgetPublicPath) return window.__widgetPublicPath;

  // 2. currentScript — valid during initial synchronous evaluation, even if
  // another app removes the src attribute (or the whole tag) a tick later
  const cs = document.currentScript;
  if (cs && cs.src) return dirOf(cs.src);

  // 3. scan for our script by known filename, in case currentScript is gone
  for (const s of document.getElementsByTagName("script")) {
    if (s.src && /widget-\w+\.js(\?|$)/.test(s.src)) return dirOf(s.src);
  }

  // 4. hardcoded CDN fallback (inject the real one via DefinePlugin)
  return FALLBACK;
}

window.__widgetPublicPath = detect();
__webpack_public_path__ = window.__widgetPublicPath;
