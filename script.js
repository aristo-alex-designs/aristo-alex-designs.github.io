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
    card.href = `mailto:aristoalexdesigns@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

updateServicePrices();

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
