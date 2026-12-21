// Copy: data-copy="text" or data-copy-url="/file.md". Feedback swaps the icon for a check.
const CHECK = '<svg class="i" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
document.addEventListener("click", async (e) => {
  const copy = e.target.closest(".copy");
  if (!copy) return;
  const d = copy.dataset;
  const text = d.copy ?? (await fetch(d.copyUrl).then((r) => r.text()));
  await navigator.clipboard.writeText(text);
  const before = copy.innerHTML;
  copy.innerHTML = copy.querySelector("span") ? `${CHECK}<span>Copied</span>` : CHECK;
  d.done = "";
  setTimeout(() => { copy.innerHTML = before; delete d.done; }, 1200);
});
