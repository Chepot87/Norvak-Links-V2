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
