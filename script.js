const languageKey = "norvak-language";
const picker = document.querySelector(".language");
const buttons = picker.querySelectorAll("[data-lang]");
const copy = Array.from(document.querySelectorAll("[data-es]"), (element) => ({
  element,
  en: element.textContent,
  es: element.dataset.es,
}));
const contact = document.getElementById("contact");
const contactURL = new URL(contact.href);

function applyLanguage(language) {
  document.documentElement.lang = language;
  for (const item of copy) item.element.textContent = item[language];
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  const greeting = language === "es" ? contact.dataset.messageEs : contact.dataset.messageEn;
  contactURL.searchParams.set("text", greeting);
  contact.href = contactURL.href;
}

let language = "en";
try {
  if (localStorage.getItem(languageKey) === "es") language = "es";
} catch {
  // Switching languages also works when the browser disables storage.
}

applyLanguage(language);
picker.hidden = false;
for (const button of buttons) {
  button.addEventListener("click", () => {
    const selection = button.dataset.lang;
    applyLanguage(selection);
    try {
      localStorage.setItem(languageKey, selection);
    } catch {
      // Keep the selection active for this visit.
    }
  });
}

/* Appearance is independent of language; storage is scoped to this origin. */
(() => {
  const root = document.documentElement;
  const key = "norvak-appearance";
  const modes = ["neon", "navy", "light"];
  const colors = { neon: "#101112", navy: "#0e1726", light: "#f3f5f8" };
  const languageControl = document.querySelector(".language");
  if (!languageControl) return;
  const control = document.createElement("label");
  control.className = "appearance-picker";
  control.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/></svg>';
  const select = document.createElement("select");
  const labels = { en: ["Neon", "Navy", "Light"], es: ["Neón", "Navy", "Claro"] };
  for (const mode of modes) {
    const option = document.createElement("option");
    option.value = mode;
    select.append(option);
  }
  control.append(select);
  languageControl.insertAdjacentElement("afterend", control);
  function translate() {
    const es = root.lang === "es";
    select.setAttribute("aria-label", es ? "Apariencia del sitio" : "Site appearance");
    select.title = es ? "Apariencia" : "Appearance";
    Array.from(select.options).forEach((option, i) => {
      option.textContent = labels[es ? "es" : "en"][i];
    });
  }
  function apply(value, persist = false) {
    const mode = modes.includes(value) ? value : "neon";
    root.dataset.theme = mode;
    select.value = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colors[mode]);
    if (persist) { try { localStorage.setItem(key, mode); } catch {} }
  }
  let initial = "neon";
  try { initial = localStorage.getItem(key) || initial; } catch {}
  translate();
  apply(initial);
  select.addEventListener("change", () => apply(select.value, true));
  new MutationObserver(translate).observe(root, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("storage", event => {
    if (event.key === key) apply(event.newValue);
  });
})();
