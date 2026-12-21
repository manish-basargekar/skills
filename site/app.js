// Copy: data-copy="text" or data-copy-url="/file.md". Hide: data-hide="id" (remembered).
const CHECK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
if (localStorage.getItem("hide-bonus")) document.getElementById("bonus")?.setAttribute("hidden", "");
document.addEventListener("click", async (e) => {
  const copy = e.target.closest(".copy");
  if (copy) {
    const d = copy.dataset;
    const text = d.copy ?? (await fetch(d.copyUrl).then((r) => r.text()));
    await navigator.clipboard.writeText(text);
    const before = copy.innerHTML;
    copy.innerHTML = copy.classList.contains("icon") ? CHECK : "copied";
    d.done = "";
    setTimeout(() => { copy.innerHTML = before; delete d.done; }, 1200);
    return;
  }
  const hide = e.target.closest("[data-hide]");
  if (hide) {
    document.getElementById(hide.dataset.hide).hidden = true;
    localStorage.setItem("hide-" + hide.dataset.hide, "1");
  }
});
