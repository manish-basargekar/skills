// Copy: data-copy="text", data-copy-from="element-id" or data-copy-url="/file.md".
const CHECK = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
document.addEventListener("click", async (e) => {
  const copy = e.target.closest(".copy");
  if (copy) {
    const d = copy.dataset;
    const text = d.copy ?? (d.copyFrom ? document.getElementById(d.copyFrom).textContent
      : await fetch(d.copyUrl).then((r) => r.text()));
    await navigator.clipboard.writeText(text);
    const before = copy.innerHTML;
    copy.innerHTML = copy.classList.contains("icon") ? CHECK : "copied";
    d.done = "";
    setTimeout(() => { copy.innerHTML = before; delete d.done; }, 1200);
    return;
  }
  // Expand a row in place.
  const toggle = e.target.closest(".toggle");
  if (toggle) {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    const open = toggle.getAttribute("aria-expanded") !== "true";
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open);
  }
});
