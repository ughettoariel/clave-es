(() => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) return;
  try {
    const stored = localStorage.getItem("color-scheme");
    if (stored === "light" || stored === "dark") {
      meta.content = stored;
    } else {
      meta.content = "light dark";
    }
  } catch {
    meta.content = "light dark";
  }
})();
