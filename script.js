document.addEventListener("DOMContentLoaded", () => {
  // 1. Année dynamique dans le footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Sélecteur de palette (Nuit électrique, Crème et cobalt, Forêt néon)
  const root = document.documentElement;
  const themeBtns = document.querySelectorAll("[data-theme-btn]");
  let savedTheme = "nuit";
  try {
    const stored = localStorage.getItem("portfolio-theme");
    if (["nuit", "creme", "foret"].includes(stored)) savedTheme = stored;
  } catch { /* Stockage indisponible. */ }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("portfolio-theme", theme); } catch { /* Stockage indisponible. */ }
    themeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeBtn === theme);
      btn.setAttribute("aria-pressed", String(btn.dataset.themeBtn === theme));
    });
  }

  applyTheme(savedTheme);
  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeBtn));
  });

  // 3. Menu mobile
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (menuToggle && mobileMenu) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.focus();
      }
    });
  }

  // 4. Filtrage des projets
  const filterBtns = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // 5. Copier au clic (e-mail)
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  document.querySelectorAll("[data-copy]").forEach((el) => {
    el.addEventListener("click", async () => {
      const text = el.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copié : ${text}`);
      } catch {
        showToast(`E-mail : ${text}`);
      }
    });
  });

  // 6. Rejouer l'animation du bloc de code
  const replayBtn = document.getElementById("replayCode");
  const codeWindow = document.getElementById("codeWindow");
  if (replayBtn && codeWindow) {
    replayBtn.addEventListener("click", () => {
      const lines = codeWindow.querySelectorAll(".type");
      lines.forEach((line) => {
        line.style.animation = "none";
        void line.offsetWidth; // Force reflow
        line.style.animation = "";
      });
    });
  }

  // 7. Formulaire de contact
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");
  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = contactForm.elements.namedItem("name").value.trim();
      const email = contactForm.elements.namedItem("email").value.trim();
      const message = contactForm.elements.namedItem("message").value.trim();

      if (!name || !email || !message) {
        formFeedback.textContent = "Merci de remplir tous les champs.";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formFeedback.textContent = "Veuillez saisir une adresse e-mail valide.";
        return;
      }

      const recipient = contactForm.dataset.recipient.trim();
      if (!recipient) {
        formFeedback.textContent = "L’adresse de contact doit encore être configurée.";
        return;
      }
      const subject = encodeURIComponent("Message de " + name);
      const body = encodeURIComponent(message + "\n\n" + name + " — " + email);
      window.location.href = "mailto:" + recipient + "?subject=" + subject + "&body=" + body;
      formFeedback.textContent = "Votre logiciel de messagerie va s’ouvrir.";
    });
  }

  // 8. Apparition au défilement (Scroll Reveal)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 9. Lien actif dans la barre de navigation
  const sections = document.querySelectorAll("section[id], footer[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }
});
