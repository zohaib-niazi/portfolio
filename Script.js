const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

/* MOBILE NAVIGATION */

if (menuBtn && navLinks) {

    function closeMobileMenu(returnFocus = false) {
        navLinks.classList.remove("active");
        menuBtn.textContent = "☰";
        menuBtn.setAttribute("aria-expanded", "false");

        if (returnFocus) {
            menuBtn.focus();
        }
    }

    menuBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("active");

        menuBtn.textContent = isOpen ? "✕" : "☰";
        menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            closeMobileMenu();
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            const isOpen =
                menuBtn.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMobileMenu(true);
            }
        }
    });

}

/* PREMIUM BIDIRECTIONAL SCROLL REVEAL */

document.body.classList.add("js-ready");

const revealElements = document.querySelectorAll(
    ".reveal, .about-card, .skill-card, .skills-container, .service-card, .services-container, .project-card, .projects-container, .certificate-card, .certificates-container"
);

let lastScrollPosition = window.scrollY;
let scrollDirection = "down";

revealElements.forEach((element, index) => {
    element.classList.add("scroll-reveal");
    element.dataset.direction = "down";

    const isCard = element.matches(
        ".about-card, .skill-card, .service-card, .project-card, .certificate-card"
    );

    if (isCard) {
        element.style.setProperty(
            "--reveal-delay",
            `${(index % 4) * 100}ms`
        );
    }
});

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        const element = entry.target;

        if (entry.isIntersecting) {
            element.dataset.direction = scrollDirection;
            element.classList.add("is-visible");
        } else {
            element.dataset.direction = scrollDirection;
            element.classList.remove("is-visible");
        }
    });
}, {
    threshold: 0.12,
    rootMargin: "0px 0px -35px 0px"
});

revealElements.forEach(element => {
    revealObserver.observe(element);
});

/* GOLDEN SCROLL PROGRESS BAR */

const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
document.body.appendChild(progressBar);

let progressFrame = null;

function updateScrollProgress() {
    const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollableHeight > 0
        ? (window.scrollY / scrollableHeight) * 100
        : 0;

    progressBar.style.width = `${progress}%`;
}

function handleScroll() {
    const currentScrollPosition = window.scrollY;

    if (currentScrollPosition < lastScrollPosition) {
        scrollDirection = "up";
    } else if (currentScrollPosition > lastScrollPosition) {
        scrollDirection = "down";
    }

    lastScrollPosition = currentScrollPosition;

    if (progressFrame) {
        cancelAnimationFrame(progressFrame);
    }

    progressFrame = requestAnimationFrame(updateScrollProgress);
}

window.addEventListener("scroll", handleScroll, {
    passive: true
});

window.addEventListener("resize", updateScrollProgress);

updateScrollProgress();

/* PREMIUM CURSOR GLOW */

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const canUseMouse = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
).matches;

if (!reduceMotion && canUseMouse) {
    const cursorGlow = document.createElement("div");
    cursorGlow.className = "cursor-glow";
    document.body.appendChild(cursorGlow);

    window.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;

        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
        cursorGlow.classList.add("cursor-glow-active");
    }, {
        passive: true
    });

    document.addEventListener("pointerleave", () => {
        cursorGlow.classList.remove("cursor-glow-active");
    });
}
/* PREMIUM 3D CARD INTERACTION */

const premiumCards = document.querySelectorAll(
    ".skill-card, .service-card, .project-card, .certificate-card"
);

if (!reduceMotion) {
    premiumCards.forEach(card => {
        let animationFrame = null;

        card.addEventListener("pointerenter", event => {
            if (event.pointerType !== "mouse") return;
            card.classList.add("premium-hover");
        });

        card.addEventListener("pointermove", event => {
            if (event.pointerType !== "mouse") return;

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const percentX = x / rect.width;
            const percentY = y / rect.height;

            const rotateY = (percentX - 0.5) * 12;
            const rotateX = (0.5 - percentY) * 12;

            const floatX = (percentX - 0.5) * 20;
            const floatY = (percentY - 0.5) * 20;

            cancelAnimationFrame(animationFrame);

            animationFrame = requestAnimationFrame(() => {
                card.style.setProperty("--mouse-x", `${x}px`);
                card.style.setProperty("--mouse-y", `${y}px`);
                card.style.setProperty("--rotate-x", `${rotateX}deg`);
                card.style.setProperty("--rotate-y", `${rotateY}deg`);
                card.style.setProperty("--float-x", `${floatX}px`);
                card.style.setProperty("--float-y", `${floatY}px`);
            });
        });

        card.addEventListener("pointerleave", () => {
            cancelAnimationFrame(animationFrame);

            card.classList.remove("premium-hover");

            card.style.setProperty("--rotate-x", "0deg");
            card.style.setProperty("--rotate-y", "0deg");
            card.style.setProperty("--float-x", "0px");
            card.style.setProperty("--float-y", "0px");
            card.style.setProperty("--mouse-x", "50%");
            card.style.setProperty("--mouse-y", "50%");
        });
    });
}

/* ACTIVE DOCK NAVIGATION */

const sections = document.querySelectorAll("main section[id]");

const navItems = document.querySelectorAll(
    "#navLinks a[href^='#']"
);

function setActiveLink(sectionId) {
    const activeSection = sectionId === "stats"
        ? "about"
        : sectionId;

    navItems.forEach(link => {
        const isActive =
            link.getAttribute("href") === `#${activeSection}`;

        link.classList.toggle("active-link", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

/* AUTOMATIC CURRENT SECTION DETECTION */

let sectionObserverFrame = null;

function updateActiveSection() {
    if (!sections.length) return;

    const activationPoint = window.innerHeight * 0.35;

    let currentSection = sections[0];

    sections.forEach(section => {
        const rect = section.getBoundingClientRect();

        if (rect.top <= activationPoint) {
            currentSection = section;
        }
    });

    if (currentSection) {
        setActiveLink(currentSection.id);
    }
}

function scheduleActiveSectionUpdate() {
    if (sectionObserverFrame) {
        cancelAnimationFrame(sectionObserverFrame);
    }

    sectionObserverFrame = requestAnimationFrame(
        updateActiveSection
    );
}

window.addEventListener("scroll", scheduleActiveSectionUpdate, {
    passive: true
});

window.addEventListener("resize", scheduleActiveSectionUpdate);

window.addEventListener("load", updateActiveSection);

window.addEventListener("hashchange", scheduleActiveSectionUpdate);

/* DOCK CLICK FEEDBACK */

navItems.forEach(link => {
    link.addEventListener("click", () => {
        const targetId = link.getAttribute("href").slice(1);
        setActiveLink(targetId);
    });
});

updateActiveSection();
/* ANIMATED COUNTER */
/* ANIMATED COUNTER */

const counters = document.querySelectorAll(".counter");

const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = Number(counter.dataset.target);

            if (reduceMotion) {
                counter.textContent = target;
                observer.unobserve(counter);
                return;
            }

            const duration = 1800;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const progress = Math.min(
                    (currentTime - startTime) / duration,
                    1
                );

                const easeOut = 1 - Math.pow(1 - progress, 4);

                counter.textContent = Math.floor(target * easeOut);

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
            observer.unobserve(counter);
        }
    });
}, {
    threshold: 0.5
});

counters.forEach(counter => {
    counterObserver.observe(counter);
});

/* AJAX CONTACT FORM */

const messageForm = document.querySelector(".message-form");

if (messageForm) {
    const submitButton = messageForm.querySelector(".contact-submit");

    const formStatus = document.createElement("p");
    formStatus.className = "form-status";
    formStatus.setAttribute("role", "status");
    formStatus.setAttribute("aria-live", "polite");

    submitButton.insertAdjacentElement("afterend", formStatus);

    messageForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const originalText = submitButton.innerHTML;

        submitButton.disabled = true;
        submitButton.innerHTML = "Sending...";

        formStatus.textContent = "";
        formStatus.className = "form-status";

        try {
            const response = await fetch(messageForm.action, {
                method: "POST",
                body: new FormData(messageForm),
                headers: {
                    Accept: "application/json"
                }
            });

            if (response.ok) {
                formStatus.textContent =
                    "✓ Thank you! Your message has been sent successfully.";

                formStatus.classList.add("success");
                messageForm.reset();
            } else {
                formStatus.textContent =
                    "Something went wrong. Please try again.";

                formStatus.classList.add("error");
            }
        } catch (error) {
            formStatus.textContent =
                "Network error. Please check your internet and try again.";

            formStatus.classList.add("error");
        }

        submitButton.disabled = false;
        submitButton.innerHTML = originalText;
    });
}

/* LUXURY INTERACTIVE GALLERY */

const galleryBox = document.getElementById("galleryOpeningBox");
const openGalleryBtn = document.getElementById("openGallery");
const closeGalleryBtn = document.getElementById("closeGallery");
const galleryExperience = document.getElementById("galleryExperience");
const gallerySlider = document.getElementById("gallerySlider");
const galleryTrack = document.querySelector(".gallery-track");
const galleryPrev = document.getElementById("galleryPrev");
const galleryNext = document.getElementById("galleryNext");

if (
    galleryBox &&
    openGalleryBtn &&
    closeGalleryBtn &&
    galleryExperience &&
    gallerySlider &&
    galleryTrack
) {
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let galleryAnimation = null;
    let galleryObserver = null;
    let galleryVisible = false;
    let galleryHovered = false;
    let dragging = false;
    let startX = 0;
    let startTime = 0;
    let currentPointer = null;

    // Duplicate images for seamless scrolling
    if (!galleryTrack.dataset.duplicated) {
        const originalItems = Array.from(galleryTrack.children);

        originalItems.forEach(item => {
            const clone = item.cloneNode(true);

            clone.setAttribute("aria-hidden", "true");

            clone.querySelectorAll("img").forEach(img => {
                img.alt = "";
            });

            galleryTrack.appendChild(clone);
        });

        galleryTrack.dataset.duplicated = "true";
    }

    function updateGalleryMovement() {
        if (!galleryAnimation || reduceMotion) return;

        if (galleryVisible && !galleryHovered && !dragging) {
            galleryAnimation.play();
        } else {
            galleryAnimation.pause();
        }
    }

    function initializeGallery() {
        if (galleryObserver) return;

        const animations = galleryTrack.getAnimations();

        galleryAnimation = animations.find(animation =>
            animation.animationName === "galleryLuxuryMove"
        );

        if (galleryAnimation) {
            galleryAnimation.pause();
        }

        galleryObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                galleryVisible = entry.isIntersecting;
                updateGalleryMovement();
            });
        }, {
            threshold: 0.15
        });

        galleryObserver.observe(gallerySlider);
    }

    // Open the luxury gallery
    openGalleryBtn.addEventListener("click", () => {
        galleryBox.classList.add("gallery-hidden");

        galleryExperience.classList.add("gallery-active");

        setTimeout(() => {
            galleryBox.style.display = "none";

            initializeGallery();
        }, 700);
    });

    // Close the gallery
    closeGalleryBtn.addEventListener("click", () => {
        if (galleryObserver) {
            galleryObserver.disconnect();
            galleryObserver = null;
        }

        galleryVisible = false;
        galleryHovered = false;
        dragging = false;

        if (galleryAnimation) {
            galleryAnimation.pause();
        }

        galleryExperience.classList.remove("gallery-active");

        galleryBox.style.display = "flex";

        requestAnimationFrame(() => {
            galleryBox.classList.remove("gallery-hidden");
        });
    });

    // Pause while hovering
    gallerySlider.addEventListener("mouseenter", () => {
        galleryHovered = true;
        updateGalleryMovement();
    });

    gallerySlider.addEventListener("mouseleave", () => {
        galleryHovered = false;
        updateGalleryMovement();
    });

    // Manual dragging
    gallerySlider.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (!galleryAnimation || reduceMotion) return;

        dragging = true;
        currentPointer = event.pointerId;
        startX = event.clientX;
        startTime = Number(galleryAnimation.currentTime) || 0;

        galleryAnimation.pause();
        gallerySlider.setPointerCapture(event.pointerId);
    });

    gallerySlider.addEventListener("pointermove", event => {
        if (!dragging || event.pointerId !== currentPointer) return;

        const distance = event.clientX - startX;

        galleryAnimation.currentTime = Math.max(
            0,
            startTime - distance / 0.06
        );
    });

    function stopGalleryDrag(event) {
        if (!dragging) return;

        if (event && event.pointerId !== currentPointer) return;

        dragging = false;
        currentPointer = null;

        updateGalleryMovement();
    }

    gallerySlider.addEventListener("pointerup", stopGalleryDrag);
    gallerySlider.addEventListener("pointercancel", stopGalleryDrag);
    gallerySlider.addEventListener("lostpointercapture", stopGalleryDrag);

    // Previous and next controls
    function moveGallery(direction) {
        if (!galleryAnimation || reduceMotion) return;

        galleryAnimation.pause();

        const currentTime = Number(galleryAnimation.currentTime) || 0;

        galleryAnimation.currentTime = Math.max(
            0,
            currentTime + direction * 5000
        );

        updateGalleryMovement();
    }

    if (galleryPrev) {
        galleryPrev.addEventListener("click", () => {
            moveGallery(-1);
        });
    }

    if (galleryNext) {
        galleryNext.addEventListener("click", () => {
            moveGallery(1);
        });
    }
}

