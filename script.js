const WHATSAPP_NUMBER = "213674649441";

const FEATURED_HERO = {
    name: "Dark Cherry Gloss",
    category: "Classic",
    price: 2000,
    image: "nails.jpg",
    description: "Deep cherry-burgundy almond nails finished with a rich, high-shine gel top coat."
};

const NAILS = [
    {
        name: "Pose gel simple",
        category: "Classic",
        price: 2000,
        image: "IMG_20261230_003458_565.jpg",
        description: "Finition amande rose poudré brillante et élégante."
    },
    {
        name: "French",
        category: "French",
        price: 2000,
        image: "IMG_20261230_003509_474.jpg",
        description: "Base nude translucide avec pointes French rose pastel et contours cœurs."
    },
    {
        name: "Press on nails",
        category: "Nail Art",
        price: 2000,
        originalPrice: 3000,
        image: "IMG_20261230_003512_691.jpg",
        description: "Coffret pastel mêlant French rose/jaune, pois, motifs floraux et fleurs 3D."
    },
    {
        name: "Pose gel + nail art",
        category: "Nail Art",
        price: 2000,
        image: "IMG_20261230_003516_154.jpg",
        description: "Teinte nude douce rehaussée de fleurs blanches et reliefs discrets."
    },
    {
        name: "Pose gel + vernis semi permanent",
        category: "French",
        price: 2000,
        image: "IMG_20261230_003520_434.jpg",
        description: "Dégradé babyboomer rose lacté vers blanc doux sur forme amande."
    },
    {
        name: "Pose gel milky white",
        category: "Classic",
        price: 2000,
        image: "IMG_20261230_003527_761.jpg",
        description: "Voile blanc laiteux nacré au fini brillant et épuré."
    }
];

const formatDA = (amount) => `${amount.toLocaleString("en-US")} DA`;

/* =========================================
   LOOKBOOK PAGE LOGIC (index.html)
   ========================================= */
const grid = document.getElementById("nail-grid");
const filterBar = document.getElementById("filter-bar");
const searchDrawer = document.getElementById("search-drawer");
const searchInput = document.getElementById("nail-search");
const modal = document.getElementById("modal");
const modalImage = document.getElementById("modal-image");
const modalThumbs = document.getElementById("modal-thumbs");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalPrice = document.getElementById("modal-price");
const addToBagBtn = document.getElementById("add-to-bag");
const bagDrawer = document.getElementById("bag-drawer");
const bagItemsEl = document.getElementById("bag-items");
const bagTotalEl = document.getElementById("bag-total");
const bagCheckout = document.getElementById("bag-checkout");
const bagCountEl = document.getElementById("bag-count");
const mobileBagCountEl = document.getElementById("mobile-bag-count");

let activeCategory = "All";
let activeItem = null;
let selectedShape = "Amande";
let selectedFinish = "Brillante";
let bag = [];

function renderFilters() {
    if (!filterBar) return;
    const categories = ["All", ...new Set(NAILS.map((n) => n.category))];
    filterBar.innerHTML = categories.map((cat) => {
        const count = cat === "All" ? NAILS.length : NAILS.filter((n) => n.category === cat).length;
        const activeClass = cat === activeCategory ? "active" : "";
        return `<button class="filter-btn ${activeClass}" data-category="${cat}" role="tab">${cat} (${count})</button>`;
    }).join("");

    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeCategory = btn.dataset.category;
            renderFilters();
            renderNails();
        });
    });
}

function renderNails() {
    if (!grid) return;
    const query = (searchInput?.value || "").trim().toLowerCase();
    const filtered = NAILS.filter((item) => {
        const matchesCat = activeCategory === "All" || item.category === activeCategory;
        const matchesQuery = !query ||
            item.name.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query);
        return matchesCat && matchesQuery;
    });

    grid.innerHTML = filtered.map((item) => {
        const index = String(NAILS.indexOf(item) + 1).padStart(2, "0");
        const priceHtml = item.originalPrice
            ? `<span class="price"><del class="price-old">${formatDA(item.originalPrice)}</del> ${formatDA(item.price)}</span>`
            : `<span class="price">${formatDA(item.price)}</span>`;
        const saleBadge = item.originalPrice
            ? `<span class="sale-badge">Save ${formatDA(item.originalPrice - item.price)}</span>`
            : "";

        return `
        <article class="nail-card">
            <div class="nail-media" data-name="${item.name}">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
                <span class="card-index">${index}</span>
                ${saleBadge}
            </div>
            <div class="nail-body">
                <div class="nail-meta">${item.category}</div>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="nail-footer">
                    ${priceHtml}
                    <button class="book-link" type="button" data-name="${item.name}">Customize &amp; Book</button>
                </div>
            </div>
        </article>
        `;
    }).join("");

    grid.querySelectorAll("[data-name]").forEach((el) => {
        el.addEventListener("click", () => {
            const selected = NAILS.find((n) => n.name === el.dataset.name);
            if (selected) openModal(selected);
        });
    });
}

function getModalAddons() {
    return Array.from(document.querySelectorAll("#addon-options input:checked")).map((input) => ({
        label: input.value,
        price: Number(input.dataset.price)
    }));
}

function updateModalPrice() {
    if (!activeItem || !modalPrice) return;
    const extras = getModalAddons().reduce((sum, a) => sum + a.price, 0);
    const currentTotal = activeItem.price + extras;

    if (activeItem.originalPrice) {
        const oldTotal = activeItem.originalPrice + extras;
        modalPrice.innerHTML = `<del class="price-old">${formatDA(oldTotal)}</del> ${formatDA(currentTotal)} <span class="modal-sale-tag">SALE</span>`;
    } else {
        modalPrice.textContent = formatDA(currentTotal);
    }
}

function openModal(item) {
    if (!modal) return;
    activeItem = item;
    selectedShape = "Amande";
    selectedFinish = "Brillante";
    document.querySelectorAll("#shape-options .swatch").forEach((b) => b.classList.toggle("active", b.dataset.value === selectedShape));
    document.querySelectorAll("#finish-options .swatch").forEach((b) => b.classList.toggle("active", b.dataset.value === selectedFinish));
    document.querySelectorAll("#addon-options input").forEach((i) => { i.checked = false; });

    modalImage.src = item.image;
    modalImage.alt = item.name;
    modalCategory.textContent = `Style: ${item.category}`;
    modalTitle.textContent = item.name;
    modalDesc.textContent = item.description;
    updateModalPrice();

    if (modalThumbs) modalThumbs.innerHTML = "";

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function openBag() {
    if (!bagDrawer) return;
    bagDrawer.classList.add("open");
    bagDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeBag() {
    if (!bagDrawer) return;
    bagDrawer.classList.remove("open");
    bagDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function renderBag() {
    if (!bagItemsEl || !bagTotalEl || !bagCheckout) return;
    if (bagCountEl) bagCountEl.textContent = bag.length;
    if (mobileBagCountEl) mobileBagCountEl.textContent = bag.length;

    if (!bag.length) {
        bagItemsEl.innerHTML = `<p class="bag-empty">Your booking bag is empty. Select a set from the lookbook to customize it.</p>`;
        bagTotalEl.textContent = "0 DA";
        bagCheckout.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Lili's Nails, I would like to book an appointment.")}`;
        return;
    }

    const total = bag.reduce((sum, entry) => sum + entry.totalPrice, 0);
    bagTotalEl.textContent = formatDA(total);

    bagItemsEl.innerHTML = bag.map((entry, idx) => `
        <div class="bag-item">
            <div class="bag-item-info">
                <h4>${entry.name}</h4>
                <p>Shape: ${entry.shape} · Finish: ${entry.finish}</p>
                ${entry.addons.length ? `<p>${entry.addons.map((a) => a.label).join(", ")}</p>` : ""}
                <p><strong>${formatDA(entry.totalPrice)}</strong></p>
            </div>
            <button class="bag-remove" type="button" data-remove="${idx}">Remove</button>
        </div>
    `).join("");

    bagItemsEl.querySelectorAll(".bag-remove").forEach((btn) => {
        btn.addEventListener("click", () => {
            bag.splice(Number(btn.dataset.remove), 1);
            renderBag();
        });
    });

    const summary = bag.map((entry, i) => {
        const extras = entry.addons.length ? ` | Add-ons: ${entry.addons.map((a) => a.label).join(", ")}` : "";
        return `${i + 1}. ${entry.name} (${entry.shape}, ${entry.finish})${extras} — ${formatDA(entry.totalPrice)}`;
    }).join("\n");

    const message = `Hello Lili's Nails, I would like to book:\n${summary}\n\nTotal: ${formatDA(total)}`;
    bagCheckout.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll("#shape-options .swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
        selectedShape = btn.dataset.value;
        document.querySelectorAll("#shape-options .swatch").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
    });
});

document.querySelectorAll("#finish-options .swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
        selectedFinish = btn.dataset.value;
        document.querySelectorAll("#finish-options .swatch").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
    });
});

document.querySelectorAll("#addon-options input").forEach((input) => {
    input.addEventListener("change", updateModalPrice);
});

addToBagBtn.addEventListener("click", () => {
    if (!activeItem) return;
    const addons = getModalAddons();
    const totalPrice = activeItem.price + addons.reduce((sum, a) => sum + a.price, 0);
    bag.push({
        name: activeItem.name,
        shape: selectedShape,
        finish: selectedFinish,
        addons,
        totalPrice
    });
    renderBag();
    closeModal();
    openBag();
});

document.getElementById("hero-customize-btn").addEventListener("click", () => openModal(FEATURED_HERO));
document.getElementById("promo-close").addEventListener("click", () => {
    document.getElementById("promo-card").style.display = "none";
});
document.getElementById("search-trigger").addEventListener("click", () => {
    searchDrawer.hidden = !searchDrawer.hidden;
    if (!searchDrawer.hidden) searchInput.focus();
});
searchInput.addEventListener("input", renderNails);

document.getElementById("bag-trigger").addEventListener("click", openBag);
document.getElementById("mobile-bag-trigger").addEventListener("click", openBag);
modal.addEventListener("click", (e) => { if (e.target.dataset.close === "true") closeModal(); });
bagDrawer.addEventListener("click", (e) => { if (e.target.dataset.bagClose === "true") closeBag(); });
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (modal.classList.contains("open")) closeModal();
        if (bagDrawer.classList.contains("open")) closeBag();
    }
});

renderFilters();
renderNails();
renderBag();
