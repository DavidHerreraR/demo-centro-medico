/* =========================================================
   Doctoras Durán — script.js
   1) Menú glass accesible (toggle, Escape, cierre al click, resize)
   2) Capa de medición de eventos lista para Meta / Google
   ========================================================= */

/* ---------------- 1) MENÚ ---------------- */
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-menu a");

const closeMenu = () => {
  if (!navToggle || !navMenu) return;
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Abrir menú");
  navMenu.classList.remove("is-open");
  document.body.classList.remove("nav-open");
};

const openMenu = () => {
  if (!navToggle || !navMenu) return;
  navToggle.setAttribute("aria-expanded", "true");
  navToggle.setAttribute("aria-label", "Cerrar menú");
  navMenu.classList.add("is-open");
  document.body.classList.add("nav-open");
};

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu() : openMenu();
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1024px)").matches) closeMenu();
  });
}

/* ---------------- 2) AÑO DEL FOOTER ---------------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------------- 2b) ANIMACIONES DE APARICIÓN (scroll reveal) ----------------
   Mejora progresiva: solo se activa si hay soporte y el usuario no pidió
   reducir el movimiento. Si falla, el contenido se ve normal. */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealEls = document.querySelectorAll(
    ".section-head, .card, .service-card, .testimonial, .stat, .value-text, .value-media, .faq details, .footer-cta-inner"
  );
  revealEls.forEach((el) => el.classList.add("reveal"));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  revealEls.forEach((el) => io.observe(el));
}

/* =========================================================
   3) MEDICIÓN DE EVENTOS (Meta / Google Ads / GA4 / GTM)
   ---------------------------------------------------------
   Cada función dispara un evento con nombre claro. Aquí se
   conectan las plataformas cuando se instalen sus scripts.
   NOTA DE PRIVACIDAD: no enviar datos personales sensibles
   (nombre, cédula, teléfono del paciente) en estos eventos.
   ========================================================= */

function trackEvent(eventName, params = {}) {
  // --- Google Tag Manager ---
  // window.dataLayer = window.dataLayer || [];
  // window.dataLayer.push({ event: eventName, ...params });

  // --- Google Analytics 4 / Google Ads (gtag) ---
  // if (typeof gtag === "function") {
  //   gtag("event", eventName, params);
  // }
  // Conversión de Google Ads (reemplazar AW-XXXX/CONVERSION_LABEL):
  // if (typeof gtag === "function") {
  //   gtag("event", "conversion", { send_to: "AW-XXXX/CONVERSION_LABEL" });
  // }

  // --- Meta Pixel (fbq) ---
  // if (typeof fbq === "function") {
  //   fbq("track", "Lead");                 // evento estándar
  //   fbq("trackCustom", eventName, params); // evento personalizado
  // }

  // Mientras no haya plataformas conectadas, dejamos traza en consola:
  if (window.console) console.debug("[track]", eventName, params);
}

/* Eventos específicos solicitados */
function whatsappClick(params) { trackEvent("whatsapp_click", params); }
function phoneClick(params)    { trackEvent("phone_click", params); }
function mapsClick(params)     { trackEvent("maps_click", params); }
function socialClick(params)   { trackEvent("social_click", params); }
function leadSubmit(params)    { trackEvent("lead_submit", params); }

/* Enlazado automático por atributo data-evt="whatsapp|phone|maps|social" */
const EVT_MAP = {
  whatsapp: whatsappClick,
  phone: phoneClick,
  maps: mapsClick,
  social: socialClick,
};

document.querySelectorAll("[data-evt]").forEach((el) => {
  el.addEventListener("click", () => {
    const type = el.getAttribute("data-evt");
    const handler = EVT_MAP[type];
    if (handler) {
      handler({
        location: el.closest("section, header, footer")?.id || "global",
        href: el.getAttribute("href") || "",
      });
    }
  });
});

/* ---------------- 4) SERVICIOS: tarjetas expandibles ---------------- */
const serviceCards = document.querySelectorAll(".service-card[data-service]");

const setCardState = (card, open) => {
  const btn = card.querySelector(".card-toggle");
  const panel = btn ? document.getElementById(btn.getAttribute("aria-controls")) : null;
  const name = card.querySelector("h3")?.textContent || "servicio";
  card.setAttribute("aria-expanded", String(open));
  if (btn) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", (open ? "Cerrar información de " : "Ver más sobre ") + name);
  }
  if (panel) panel.classList.toggle("is-open", open);
};

const toggleCard = (card) => {
  const willOpen = card.getAttribute("aria-expanded") !== "true";
  serviceCards.forEach((c) => { if (c !== card) setCardState(c, false); });
  setCardState(card, willOpen);
};

serviceCards.forEach((card) => {
  // Estado inicial: "medicina" abierta por defecto, el resto cerrada
  setCardState(card, card.dataset.service === "medicina");
  // Clic en cualquier parte de la tarjeta
  card.addEventListener("click", () => toggleCard(card));
  // El botón +/× está dentro de la tarjeta: evitamos doble disparo
  const btn = card.querySelector(".card-toggle");
  if (btn) btn.addEventListener("click", (e) => { e.stopPropagation(); toggleCard(card); });
});

/* Formulario (si se agrega uno más adelante):
   document.querySelector("#lead-form")?.addEventListener("submit", () => {
     leadSubmit({ form: "contacto" });
   });
*/
