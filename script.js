const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    primaryNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }));
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const navLinks = [...document.querySelectorAll(".nav-link")];
const observedSections = document.querySelectorAll("main section[id]");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = entry.target.id;
      const matching = target === "home" ? "#home" : `#${target}`;
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === matching));
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll("[data-interest]").forEach((link) => link.addEventListener("click", () => {
  const interest = document.querySelector("#interest");
  if (interest) interest.value = link.dataset.interest;
}));

const enquiryForm = document.querySelector("#enquiry-form");
const feedback = document.querySelector("#form-feedback");
if (enquiryForm && feedback) {
  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!enquiryForm.checkValidity()) {
      enquiryForm.reportValidity();
      feedback.textContent = "Please complete the required fields with a valid email address.";
      feedback.className = "form-feedback error";
      return;
    }

    const submitButton = enquiryForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.innerHTML : "";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      submitButton.textContent = "Sending...";
    }
    feedback.textContent = "Sending your enquiry securely. Please wait...";
    feedback.className = "form-feedback";

    try {
      const formData = new FormData(enquiryForm);
      formData.append("_replyto", formData.get("email"));

      const response = await fetch(enquiryForm.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      });

      let result = {};
      try { result = await response.json(); } catch (_) {}

      if (response.ok) {
        enquiryForm.reset();
        feedback.textContent = "Thank you. Your enquiry has been sent successfully. a.Dorlon will respond using the email address you provided.";
        feedback.className = "form-feedback success";
      } else {
        const details = Array.isArray(result.errors)
          ? result.errors.map((item) => item.message).filter(Boolean).join(" ")
          : "";
        feedback.textContent = details || "We couldn't send your enquiry just now. Please try again or contact us directly by email or WhatsApp.";
        feedback.className = "form-feedback error";
      }
    } catch (_) {
      feedback.textContent = "We couldn't connect to the enquiry service. Please check your internet connection and try again, or contact us directly by email or WhatsApp.";
      feedback.className = "form-feedback error";
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.innerHTML = originalButtonText;
      }
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const themeToggle = document.querySelector(".theme-toggle");
const themeLabel = themeToggle?.querySelector(".theme-label");
const themeIcon = themeToggle?.querySelector(".theme-icon");
let savedTheme = "light";
try { savedTheme = localStorage.getItem("adorlon-theme") || "light"; } catch (_) {}

function updateLogoAssets(theme) {
  document.querySelectorAll(".theme-logo, .watermark-image").forEach((img) => {
    // Capture the original light-mode path once, before the first theme swap.
    // Otherwise switching back from dark mode can mistakenly reuse the dark logo.
    if (!img.dataset.originalLightSrc) {
      img.dataset.originalLightSrc = img.dataset.lightSrc || img.getAttribute("src");
    }
    const lightSrc = img.dataset.lightSrc || img.dataset.originalLightSrc;
    const darkSrc = img.dataset.darkSrc || "assets/adorlon-logo-dark.png";
    img.src = theme === "dark" ? darkSrc : lightSrc;
  });
}
function applyTheme(theme) {
  const dark = theme === "dark";
  document.body.dataset.theme = dark ? "dark" : "light";
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  if (themeLabel) themeLabel.textContent = dark ? "Light mode" : "Dark mode";
  if (themeIcon) themeIcon.textContent = dark ? "☼" : "☾";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#111326" : "#eef1f8");
  updateLogoAssets(dark ? "dark" : "light");
}
applyTheme(savedTheme === "dark" ? "dark" : "light");
themeToggle?.addEventListener("click", () => {
  const next = document.body.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("adorlon-theme", next); } catch (_) {}
});
