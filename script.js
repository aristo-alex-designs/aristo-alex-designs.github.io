const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const currencyButtons = [...document.querySelectorAll(".currency-button")];
const serviceCards = [...document.querySelectorAll(".service-card")];
const rateStatus = document.getElementById("rate-status");
const rateEndpoint = "https://open.er-api.com/v6/latest/INR";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealItems = document.querySelectorAll(
    ".services-heading, .service-card, .portfolio-heading, .portfolio-tile, .connect-content, .platform-note, .closing > *"
  );
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => {
    item.classList.add("reveal-on-scroll");
    revealObserver.observe(item);
  });
  document.body.classList.add("motion-ready");
}

const currencyLocales = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB"
};
let exchangeRates = { INR: 1 };
let selectedCurrency = "INR";

function formatPrice(amount, currency) {
  return new Intl.NumberFormat(currencyLocales[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

function makeMailto(subject, body) {
  return `mailto:aristoalexdesigns@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function updateServicePrices() {
  if (!exchangeRates) return;

  serviceCards.forEach((card) => {
    const basePrice = Number(card.dataset.price);
    const convertedPrice = basePrice * exchangeRates[selectedCurrency];
    const formattedPrice = formatPrice(convertedPrice, selectedCurrency);
    const priceElement = card.querySelector("[data-price-display]");
    const subject = `${card.dataset.service} Request`;
    const body = `Hello Aristo, I'm interested in ${card.dataset.service}. The starting price shown is ${formattedPrice}. Please share the next steps.`;

    priceElement.textContent = formattedPrice;
    card.href = makeMailto(subject, body);
  });
}

updateServicePrices();

const requestDialog = document.getElementById("request-dialog");
const requestTitle = document.getElementById("request-title");
const requestDescription = document.getElementById("request-description");
const requestSubject = document.getElementById("request-subject");
const requestMessage = document.getElementById("request-message");
const openEmail = document.getElementById("open-email");
const requestStatus = document.getElementById("request-status");
const clientName = document.getElementById("client-name");
const clientEmail = document.getElementById("client-email");
const projectPrompt = document.getElementById("project-prompt");
const projectDetails = document.getElementById("project-details");
const projectDeadline = document.getElementById("project-deadline");
const projectBudget = document.getElementById("project-budget");
const projectReference = document.getElementById("project-reference");
let activeServiceCard = null;

const servicePrompts = {
  "Artificial Services": {
    prompt: "What creative motion project do you need?",
    placeholder: "Describe the motion work, visual effects, edits, or creative direction you have in mind…"
  },
  "Aperture Services": {
    prompt: "What visual or photo design do you need?",
    placeholder: "Describe the photos, posters, key visual, event, or brand artwork you have in mind…"
  },
  "Animation Services": {
    prompt: "What kind of animation do you need?",
    placeholder: "Share the 2D or 3D style, duration, story, characters, and where it will be used…"
  },
  "Architectural Services": {
    prompt: "What architectural or spatial project do you need?",
    placeholder: "Describe the space, building, render style, dimensions, and intended use…"
  }
};

function buildRequestBody() {
  const service = activeServiceCard?.dataset.service;
  const price = activeServiceCard?.querySelector("[data-price-display]").textContent;
  const lines = [
    "Hello Aristo,",
    "",
    `I'd like to request ${service}.`,
    `Starting price shown: ${price}.`,
    "",
    `Name: ${clientName.value.trim() || "Not provided"}`,
    `Reply email: ${clientEmail.value.trim() || "Not provided"}`,
    `Ideal timeline: ${projectDeadline.value || "Not specified"}`,
    `Budget: ${projectBudget.value.trim() || "Not specified"}`,
    `Reference link: ${projectReference.value.trim() || "Not provided"}`,
    "",
    "Project details:",
    projectDetails.value.trim() || "I would like to discuss the project with you.",
    "",
    "Please let me know the next steps."
  ];

  return lines.join("\n");
}

function updateRequestPreview() {
  if (!activeServiceCard) return;
  requestMessage.value = buildRequestBody();
  openEmail.href = makeMailto(requestSubject.value, requestMessage.value);
}

serviceCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    if (
      typeof requestDialog?.showModal !== "function" ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    const service = card.dataset.service;
    activeServiceCard = card;
    const subject = `${service} Request`;
    const prompt = servicePrompts[service] || {
      prompt: "What are you looking to create?",
      placeholder: "Share a few details about your project…"
    };

    requestTitle.textContent = `Let's talk ${service}.`;
    requestDescription.textContent = `Tell me a little about your ${service.toLowerCase()} project. Your answers will be added to an email draft for you to review.`;
    requestSubject.value = subject;
    projectPrompt.textContent = prompt.prompt;
    projectDetails.placeholder = prompt.placeholder;
    clientName.value = "";
    clientEmail.value = "";
    projectDetails.value = "";
    projectDeadline.value = "";
    projectBudget.value = "";
    projectReference.value = "";
    updateRequestPreview();
    requestStatus.textContent = "";
    requestDialog.showModal();
    projectDetails.focus();
  });
});

[
  clientName,
  clientEmail,
  projectDetails,
  projectDeadline,
  projectBudget,
  projectReference
].forEach((field) => {
  field?.addEventListener("input", updateRequestPreview);
  field?.addEventListener("change", updateRequestPreview);
});

document.getElementById("close-request")?.addEventListener("click", () => {
  requestDialog.close();
});

requestDialog?.addEventListener("click", (event) => {
  if (event.target !== requestDialog) return;
  const bounds = requestDialog.getBoundingClientRect();
  const clickedOutside = event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;

  if (clickedOutside) requestDialog.close();
});

document.getElementById("copy-request")?.addEventListener("click", async () => {
  const copyText = `To: aristoalexdesigns@gmail.com\nSubject: ${requestSubject.value}\n\n${buildRequestBody()}`;

  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard access is unavailable in this browser.");
    }

    await navigator.clipboard.writeText(copyText);
    requestStatus.textContent = "Request copied. Paste it into your email app to send.";
  } catch (error) {
    requestStatus.textContent = "Couldn't copy automatically. You can select and copy the message above.";
    console.error("Unable to copy the service request:", error);
  }
});

currencyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.disabled) return;

    selectedCurrency = button.dataset.currency;
    currencyButtons.forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle("is-active", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });
    updateServicePrices();
  });
});

async function loadExchangeRates() {
  if (!rateStatus) return;

  try {
    const response = await fetch(rateEndpoint, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Exchange-rate service returned ${response.status}`);
    }

    const data = await response.json();
    const rates = data.rates;
    const supportedCurrencies = ["USD", "EUR", "GBP"];

    if (data.result !== "success" || !rates || supportedCurrencies.some(
      (currency) => !Number.isFinite(rates[currency]) || rates[currency] <= 0
    )) {
      throw new Error("Exchange-rate service returned invalid rates");
    }

    exchangeRates = { INR: 1, USD: rates.USD, EUR: rates.EUR, GBP: rates.GBP };
    currencyButtons.forEach((button) => {
      button.disabled = false;
    });
    updateServicePrices();

    const updatedAt = data.time_last_update_utc
      ? new Date(data.time_last_update_utc)
      : null;
    const updateLabel = updatedAt && !Number.isNaN(updatedAt.valueOf())
      ? ` Rates last updated ${updatedAt.toLocaleDateString()}.`
      : "";
    rateStatus.textContent = `Converted from INR using live exchange rates.${updateLabel}`;
  } catch (error) {
    rateStatus.textContent = "Live currency conversion is unavailable right now. Prices are shown in INR.";
    console.error("Unable to load live exchange rates:", error);
  }
}

loadExchangeRates();
