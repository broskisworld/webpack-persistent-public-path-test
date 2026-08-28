// Chunk import happens later, after the host page has had time to mangle our script tag
setTimeout(() => {
  import(/* webpackChunkName: "lazy" */ "./lazy")
    .then(({ message }) => {
      console.log("[widget]", message);
      report(message);
    })
    .catch((e) => {
      console.error("[widget] chunk load FAILED:", e.message);
      report("chunk load FAILED: " + e.message);
    });
}, 50);

function report(text) {
  const p = document.createElement("p");
  p.id = "result";
  p.textContent = text;
  document.body.appendChild(p);
}
