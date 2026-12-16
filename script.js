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
    ".services-heading, .service-card, .about-content, .journey-heading, .journey-card, .connect-content, .platform-note, .closing > *"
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
    const price = card.querySelector("[data-price-display]").textContent;
    const subject = `${service} Request`;
    const body = `Hello Aristo,\n\nI would like to request ${service}.\n\nThe starting price shown is ${price}. Please share the next steps.`;

    requestTitle.textContent = `Let's talk ${service}.`;
    requestDescription.textContent = `Your ${service} request is ready to send to aristoalexdesigns@gmail.com.`;
    requestSubject.value = subject;
    requestMessage.value = body;
    openEmail.href = makeMailto(subject, body);
    requestStatus.textContent = "";
    requestDialog.showModal();
  });
});

requestMessage?.addEventListener("input", () => {
  openEmail.href = makeMailto(requestSubject.value, requestMessage.value);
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
  const copyText = `To: aristoalexdesigns@gmail.com\nSubject: ${requestSubject.value}\n\n${requestMessage.value}`;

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
