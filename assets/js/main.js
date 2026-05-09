// Step 4: Events filtering and search (events.html)
// Runs only when the required filter elements exist.
document.addEventListener("DOMContentLoaded", function () {
    // Select filter controls and event cards container.
    const searchInput = document.querySelector("#searchInput");
    const categoryFilter = document.querySelector("#categoryFilter");
    const dateFilter = document.querySelector("#dateFilter");
    const locationFilter = document.querySelector("#locationFilter");
    const resetFiltersBtn = document.querySelector("#resetFilters");
    const eventsContainer = document.querySelector("#eventsContainer");
    const noResultsAlert = document.querySelector("#noResultsAlert");

    if (!searchInput || !categoryFilter || !dateFilter || !locationFilter || !resetFiltersBtn || !eventsContainer || !noResultsAlert) {
        return;
    }

    // Collect all event cards once; each card is filtered by current inputs.
    const eventCards = Array.from(eventsContainer.children);
    const LAST_CATEGORY_KEY = "svu-last-category";

    // Normalize text for case-insensitive and trimmed comparisons.
    function normalize(value) {
        return String(value || "").toLowerCase().trim();
    }

    // Read a field from card dataset first, then from visible text as fallback.
    function getCardField(card, datasetKey, fallbackSelector) {
        const datasetValue = card.dataset ? card.dataset[datasetKey] : "";
        if (datasetValue) {
            return normalize(datasetValue);
        }

        const fallbackElement = card.querySelector(fallbackSelector);
        return normalize(fallbackElement ? fallbackElement.textContent : "");
    }

    // Apply AND-based filtering using search + category + date + location.
    function applyFilters() {
        const searchTerm = normalize(searchInput.value);
        const selectedCategory = normalize(categoryFilter.value);
        const selectedDate = normalize(dateFilter.value);
        const selectedLocation = normalize(locationFilter.value);

        let visibleCount = 0;

        eventCards.forEach(function (card) {
            const title = normalize((card.querySelector(".card-title") || {}).textContent);
            const category = getCardField(card, "category", "[data-event-category], .event-category");
            const date = getCardField(card, "date", "[data-event-date], .event-date");
            const location = getCardField(card, "location", "[data-event-location], .event-location");

            const titleMatch = !searchTerm || title.includes(searchTerm);
            const categoryMatch = !selectedCategory || selectedCategory === "all" || category.includes(selectedCategory);
            const dateMatch = !selectedDate || selectedDate === "all" || date.includes(selectedDate);
            const locationMatch = !selectedLocation || selectedLocation === "all" || location.includes(selectedLocation);

            const isMatch = titleMatch && categoryMatch && dateMatch && locationMatch;
            card.style.display = isMatch ? "" : "none";

            if (isMatch) {
                visibleCount += 1;
            }
        });

        // Toggle Bootstrap alert when no cards match.
        if (visibleCount === 0) {
            noResultsAlert.classList.remove("d-none");
        } else {
            noResultsAlert.classList.add("d-none");
        }
    }

    // Save selected category to localStorage for future visits.
    function saveCategoryPreference() {
        localStorage.setItem(LAST_CATEGORY_KEY, categoryFilter.value || "all");
    }

    // Reset all filters, restore default category, and show all cards.
    function resetFilters() {
        searchInput.value = "";
        categoryFilter.value = "all";
        dateFilter.value = "all";
        locationFilter.value = "all";
        localStorage.setItem(LAST_CATEGORY_KEY, "all");
        applyFilters();
    }

    // Restore last saved category on page load (if the option exists).
    const savedCategory = localStorage.getItem(LAST_CATEGORY_KEY);
    if (savedCategory && categoryFilter.querySelector('option[value="' + savedCategory + '"]')) {
        categoryFilter.value = savedCategory;
    }

    // Attach all required listeners for real-time filtering behavior.
    searchInput.addEventListener("input", applyFilters);
    categoryFilter.addEventListener("change", function () {
        saveCategoryPreference();
        applyFilters();
    });
    dateFilter.addEventListener("change", applyFilters);
    locationFilter.addEventListener("change", applyFilters);
    resetFiltersBtn.addEventListener("click", resetFilters);

    // Initial filter run after restoring preferences.
    applyFilters();
});

// Step 5: Contact form validation (contact.html)
// Runs only when contact form elements are present.
document.addEventListener("DOMContentLoaded", function () {
    // Select contact form fields, errors, and alerts container.
    const contactForm = document.querySelector("#contactForm");
    const nameInput = document.querySelector("#name");
    const emailInput = document.querySelector("#email");
    const messageInput = document.querySelector("#message");
    const nameError = document.querySelector("#nameError");
    const emailError = document.querySelector("#emailError");
    const messageError = document.querySelector("#messageError");
    const contactAlerts = document.querySelector("#contactAlerts");

    if (!contactForm || !nameInput || !emailInput || !messageInput || !nameError || !emailError || !messageError || !contactAlerts) {
        return;
    }

    // Basic email pattern for client-side format validation.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Helper to clear inline error messages before each validation pass.
    function clearErrors() {
        nameError.textContent = "";
        emailError.textContent = "";
        messageError.textContent = "";
    }

    // Helper to render Bootstrap alert (danger/success) in the alerts container.
    function showAlert(type, message) {
        contactAlerts.innerHTML =
            '<div class="alert alert-' +
            type +
            ' alert-dismissible fade show" role="alert">' +
            message +
            '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>' +
            "</div>";
    }

    // Validate all fields and return whether form is valid.
    function validateForm() {
        const nameValue = nameInput.value.trim();
        const emailValue = emailInput.value.trim();
        const messageValue = messageInput.value.trim();
        let isValid = true;

        clearErrors();

        if (nameValue.length < 3) {
            nameError.textContent = "الاسم مطلوب ويجب أن يحتوي على 3 أحرف على الأقل.";
            isValid = false;
        }

        if (!emailValue) {
            emailError.textContent = "البريد الإلكتروني مطلوب.";
            isValid = false;
        } else if (!emailPattern.test(emailValue)) {
            emailError.textContent = "يرجى إدخال بريد إلكتروني صالح.";
            isValid = false;
        }

        if (!messageValue) {
            messageError.textContent = "الرسالة مطلوبة.";
            isValid = false;
        }

        return isValid;
    }

    // Handle submit: prevent invalid submission, show alerts, and reset on success.
    contactForm.addEventListener("submit", function (event) {
        contactAlerts.innerHTML = "";

        if (!validateForm()) {
            event.preventDefault();
            showAlert("danger", "يرجى تصحيح الأخطاء في النموذج قبل الإرسال.");
            return;
        }

        event.preventDefault();
        showAlert("success", "تم إرسال رسالتك بنجاح.");
        contactForm.reset();
        clearErrors();
    });
});

// Step 6: Event details, booking modal, scroll-to-top, and dark mode.
document.addEventListener("DOMContentLoaded", function () {
    // Event details mapping by URL query param: ?id=<event-id>
    const eventData = {
        1: {
            title: "ندوة الابتكار الطلابي",
            date: "15 مايو 2026",
            location: "المسرح الرئيسي",
            desc: "لقاء تفاعلي يعرض مشاريع الطلاب المبتكرة وفرص تطويرها داخل الجامعة.",
            img: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80"
        },
        2: {
            title: "معرض التقنيات الحديثة",
            date: "22 مايو 2026",
            location: "قاعة المعارض",
            desc: "فعالية تجمع أحدث أدوات الذكاء الاصطناعي والتطوير الرقمي لطلاب الكليات.",
            img: "img/advanced-tech.jpg"
        },
        3: {
            title: "الملتقى المهني الجامعي",
            date: "30 مايو 2026",
            location: "مبنى إدارة الأعمال",
            desc: "منصة للتواصل بين الطلاب والشركات لاكتشاف فرص التدريب وبناء المسار المهني.",
            img: "img/students.jpg"
        },
        spring: {
            title: "مهرجان الربيع الجامعي",
            date: "12 مايو 2026",
            location: "الساحة الرئيسية - SVU",
            desc: "فعالية ربيعية تشمل أنشطة طلابية وعروضًا فنية ومسابقات متنوعة.",
            img: "img/spring-festival.jpg"
        },
        coding: {
            title: "يوم البرمجة المفتوح",
            date: "20 مايو 2026",
            location: "مبنى كلية الحاسوب",
            desc: "جلسات تقنية وتحديات برمجية عملية لطلاب التطوير والبرمجيات.",
            img: "img/creative.jpg"
        },
        music: {
            title: "أمسية الموسيقى الجامعية",
            date: "28 مايو 2026",
            location: "المسرح الكبير",
            desc: "حفل موسيقي طلابي يضم فرقًا جامعية ومواهب فردية.",
            img: "img/concert.jpg"
        }
    };

    const eventTitle = document.querySelector("#eventTitle");
    const eventDate = document.querySelector("#eventDate");
    const eventLocation = document.querySelector("#eventLocation");
    const eventDesc = document.querySelector("#eventDesc");
    const eventImg = document.querySelector("#eventImg");

    if (eventTitle && eventDate && eventLocation && eventDesc && eventImg) {
        const queryParams = new URLSearchParams(window.location.search);
        const eventId = (queryParams.get("id") || "spring").toLowerCase();
        const currentEvent = eventData[eventId] || eventData[1];

        eventTitle.textContent = currentEvent.title;
        eventDate.textContent = currentEvent.date;
        eventLocation.textContent = currentEvent.location;
        eventDesc.textContent = currentEvent.desc;
        eventImg.src = currentEvent.img;
        eventImg.alt = currentEvent.title;
    }

    // Keep Bootstrap booking modal fully functional (if modal markup exists).
    const bookingButton = document.querySelector('[data-bs-target="#bookingModal"], #bookEventBtn');
    const bookingModalElement = document.querySelector("#bookingModal");
    if (bookingButton && bookingModalElement && window.bootstrap && window.bootstrap.Modal) {
        const bookingModal = window.bootstrap.Modal.getOrCreateInstance(bookingModalElement);
        bookingButton.addEventListener("click", function () {
            bookingModal.show();
        });
    }

    // Scroll-to-top floating button with smooth behavior.
    const scrollTopBtn = document.createElement("button");
    scrollTopBtn.type = "button";
    scrollTopBtn.id = "scrollTopBtn";
    scrollTopBtn.className = "btn btn-primary rounded-circle position-fixed";
    scrollTopBtn.setAttribute("aria-label", "العودة للأعلى");
    scrollTopBtn.textContent = "↑";
    scrollTopBtn.style.bottom = "20px";
    scrollTopBtn.style.left = "20px";
    scrollTopBtn.style.width = "44px";
    scrollTopBtn.style.height = "44px";
    scrollTopBtn.style.display = "none";
    scrollTopBtn.style.zIndex = "1080";
    document.body.appendChild(scrollTopBtn);

    window.addEventListener("scroll", function () {
        if (window.scrollY > 240) {
            scrollTopBtn.style.display = "inline-flex";
            scrollTopBtn.style.alignItems = "center";
            scrollTopBtn.style.justifyContent = "center";
        } else {
            scrollTopBtn.style.display = "none";
        }
    });

    scrollTopBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Dark mode toggle with state persistence in localStorage.
    const themeToggle = document.querySelector("#themeToggle");
    const THEME_KEY = "svu-theme";
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            document.body.classList.toggle("dark-mode");
            const themeValue = document.body.classList.contains("dark-mode") ? "dark" : "light";
            localStorage.setItem(THEME_KEY, themeValue);
        });
    }
});

