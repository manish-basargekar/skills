// copy buttons: data-copy="text", data-copy-from="element-id" or data-copy-url="/file.md"
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".copy");
  if (!btn) return;
  const d = btn.dataset;
  const text = d.copy ?? (d.copyFrom ? document.getElementById(d.copyFrom).textContent
    : await fetch(d.copyUrl).then((r) => r.text()));
  await navigator.clipboard.writeText(text);
  const label = btn.textContent;
  btn.textContent = "copied"; d.done = "";
  setTimeout(() => { btn.textContent = label; delete d.done; }, 1200);
});

// expand: show the full text inline
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".toggle");
  if (!btn) return;
  const panel = document.getElementById(btn.getAttribute("aria-controls"));
  const open = btn.getAttribute("aria-expanded") !== "true";
  panel.hidden = !open;
  btn.setAttribute("aria-expanded", open);
  btn.textContent = open ? "collapse" : "expand";
});
