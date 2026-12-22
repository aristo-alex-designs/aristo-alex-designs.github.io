const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const serviceCards = [...document.querySelectorAll(".service-card")];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const primaryNavigation = document.getElementById("primary-navigation");
const menuToggle = document.querySelector(".menu-toggle");

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNavigation?.classList.toggle("is-open", !isOpen);
});

primaryNavigation?.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  primaryNavigation.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuToggle?.getAttribute("aria-expanded") !== "true") return;
  primaryNavigation?.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.focus();
});

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealItems = document.querySelectorAll(
    ".services-heading, .service-card, .packs-heading, .pack-table-wrap, .portfolio-heading, .portfolio-tile, .connect-content, .platform-note, .closing > *"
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

function makeMailto(subject, body) {
  return `mailto:aristoalexdesigns@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const packTable = document.querySelector(".pack-table");
const mobilePackList = document.getElementById("pack-mobile-list");

function renderMobilePackages() {
  if (!packTable || !mobilePackList) return;

  const packageHeaders = [...packTable.querySelectorAll("thead th")].slice(1);
  const featureRows = [...packTable.querySelectorAll("tbody tr")];

  packageHeaders.forEach((header, packageIndex) => {
    const packageName = header.querySelector("strong").textContent;
    const article = document.createElement("article");
    article.className = "pack-mobile-card";

    const title = document.createElement("h3");
    title.textContent = packageName;
    article.append(title);

    const price = document.createElement("p");
    price.className = "pack-mobile-price";
    price.textContent = header.querySelector("span").textContent;
    article.append(price);

    const details = document.createElement("dl");
    featureRows.forEach((row) => {
      const feature = document.createElement("div");
      const label = document.createElement("dt");
      label.textContent = row.querySelector("th").textContent;
      const value = document.createElement("dd");
      value.textContent = row.querySelectorAll("td")[packageIndex].textContent.trim();
      feature.append(label, value);
      details.append(feature);
    });
    article.append(details);

    const choosePackage = document.createElement("a");
    choosePackage.className = "pack-select";
    choosePackage.href = `mailto:aristoalexdesigns@gmail.com?subject=${encodeURIComponent(`AAD STUDIOS ${packageName} Package Request`)}`;
    choosePackage.dataset.package = packageName;
    choosePackage.textContent = `Choose ${packageName}`;
    article.append(choosePackage);

    mobilePackList.append(article);
  });
}

renderMobilePackages();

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
let activePackage = null;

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
  const lines = [
    "Hello Aristo,",
    "",
    activePackage
      ? `I'm interested in the AAD STUDIOS ${activePackage} package.`
      : `I'd like to request ${service}.`,
    ...(activePackage ? ["Please confirm the package inclusions, final price, and delivery schedule for my project."] : []),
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
  if (!activeServiceCard && !activePackage) return;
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
    openRequest({ serviceCard: card });
  });
});

function openRequest({ serviceCard = null, packageName = null }) {
  activeServiceCard = serviceCard;
  activePackage = packageName;
  const service = serviceCard?.dataset.service;
  const prompt = servicePrompts[service] || {
    prompt: "What business and materials should this package cover?",
    placeholder: "Tell me about your business, required items, location, and any preferred delivery schedule…"
  };

  requestTitle.textContent = service ? `Let's talk ${service}.` : `Let's plan your ${packageName} pack.`;
  requestDescription.textContent = service
    ? `Tell me a little about your ${service.toLowerCase()} project. Your answers will be added to an email draft for you to review.`
    : `Tell me about your business and package needs. The final quote will confirm the exact inclusions, costs, and schedule.`;
  requestSubject.value = service ? `${service} Request` : `AAD STUDIOS ${packageName} Package Request`;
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
}

function handlePackageRequest(event) {
  const packageLink = event.target.closest("[data-package]");
  if (!packageLink || typeof requestDialog?.showModal !== "function") return;
  event.preventDefault();
  openRequest({ packageName: packageLink.dataset.package });
}

document.querySelector(".pack-actions")?.addEventListener("click", handlePackageRequest);
mobilePackList?.addEventListener("click", handlePackageRequest);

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
