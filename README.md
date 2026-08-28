# webpack persistent public path test

Demonstrates surviving a host app that strips (or never gives us) our script tag's `src`,
which breaks webpack's `publicPath: "auto"` chunk loading.

## Run it

```
npm install && npm run build && npm run serve
```

- http://localhost:8091/broken.html — `publicPath: "auto"` + hostile fetch/eval loader, no other scripts on the page. Bundle dies at startup with `Automatic publicPath is not supported in this browser`.
- http://localhost:8091/wrong-path.html — the silent production failure: same hostile loader, but a third-party script with a src is also on the page. Auto detection falls back to scanning script tags, adopts the vendor script's URL, and the widget starts fine — then every chunk import 404s off `/vendor/`.
- http://localhost:8091/fixed.html — same hostile loader, widget derives + persists its own public path. Chunk loads.
- http://localhost:8091/stripped.html — widget loads normally, host strips `src` before the lazy import fires. Chunk loads.

## How it works

`__webpack_require__.p` is read fresh on **every** chunk request, so there's nothing to hook
per-import — capture the correct base URL once, before the host can destroy it, and pin it:

1. `src/public-path.js` is the **first** import of the entry. It runs during synchronous bundle
   evaluation, when `document.currentScript.src` is still valid even if the tag is mangled a tick later.
2. Fallback chain: persisted `window.__widgetPublicPath` → `currentScript.src` → scan script tags
   for our filename → hardcoded CDN constant.
3. The result is persisted on `window` and assigned to `__webpack_public_path__`.

## How `publicPath: "auto"` fails

Auto detection runs once, at bundle startup, before any entry code, in this order:

1. `document.currentScript.src`
2. If empty, scan all script tags and take the last one with an http(s) src — whoever's that is
3. If the scan also finds nothing, throw `Automatic publicPath is not supported in this browser`

Case 2 is the sneaky one (`wrong-path.html`): no startup error, the widget appears healthy, and
chunk imports later 404 off another script's domain.

**Gotcha:** the config must use `output.publicPath: ""`, not `"auto"`. With `"auto"`, webpack emits
a detection runtime module that runs *before* any entry code and throws when the src is missing —
your runtime assignment never gets a chance.
