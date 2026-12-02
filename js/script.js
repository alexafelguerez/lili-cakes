(() => {
    // URL de destino de Formspree y mensaje de confirmación tras enviar un pedido
    const form_endpoint_sub = "https://formspree.io/f/xkjrlgyb";
    const order_success_msg = "Done, we have sent the order; we will contact you soon.";

    // Claves usadas en localStorage para guardar favoritos, carrito y detalles del pedido
    const local_brows_keys = {
        fav_list: "LiliCakesFavData",
        cart_save: "LiliCakesOrdCart",
        order_details: "LiliCakesOrdDet"
    };

    // Conjuntos por tamaño y opciones para clasificar porciones de forma directa
    const small_med_set = new Set([
        "Small (6 servings)",
        "Medium",
        "Medium (15 servings)"
    ]);

    const large_xlarge_set = new Set([
        "Large",
        "Large (25 servings)",
        "Large (30 servings)",
        "Extra-Large",
        "Extra-Large (50 servings)"
    ]);

    const wed_options_tier = new Set([
        "Dulce de Leche & Caramelized Walnuts",
        "Caramelized Pistachio Upgrade"
    ]);

    // Catálogo principal de pasteles, imágenes y precios por opción
    const lili_cakes_catalog = {
        "caramelized-pistachio": {
            id: "caramelized-pistachio",
            name: "Caramelized Pistachio Cake",
            image: "images/cakes/pistacho_cake.jpeg",
            options: [
                { label: "Medium", price: 880 },
                { label: "Large", price: 1800 },
                { label: "Extra-Large", price: 2900 }
            ]
        },
        "guava-cheesecake": {
            id: "guava-cheesecake",
            name: "Guava Cheesecake",
            image: "images/cakes/guava_cheesecake.jpeg",
            options: [
                { label: "Small (6 servings)", price: 480 },
                { label: "Medium (15 servings)", price: 850 }
            ]
        },
        "banana-cheesecake": {
            id: "banana-cheesecake",
            name: "Banana Cheesecake",
            image: "images/cakes/bannana_cheesecake.jpeg",
            options: [
                { label: "Small (6 servings)", price: 480 },
                { label: "Medium (15 servings)", price: 680 }
            ]
        },
        "ny-cheesecake": {
            id: "ny-cheesecake",
            name: "New York-Style Cheesecake",
            image: "images/cakes/new_york_cheesecake.jpeg",
            options: [
                { label: "Small (6 servings)", price: 480 },
                { label: "Medium (15 servings)", price: 680 }
            ]
        },
        "ferrero-cake": {
            id: "ferrero-cake",
            name: "Ferrero Cake (XL)",
            image: "images/cakes/ferrero_cake.jpeg",
            options: [
                { label: "Large (25 servings)", price: 1500 },
                { label: "Extra-Large (50 servings)", price: 2650 }
            ]
        },
        "dulce-de-leche": {
            id: "dulce-de-leche",
            name: "Dulce de Leche, Nut & Cheesecake (XL)",
            image: "images/cakes/dulce_de_leche.jpeg",
            options: [
                { label: "Medium", price: 850 },
                { label: "Large (double filling, 25 servings)", price: 1400 },
                { label: "Extra-Large (double filling, 50 servings)", price: 2380 }
            ]
        },
        "red-velvet": {
            id: "red-velvet",
            name: "Red Velvet Cake (XL)",
            image: "images/cakes/red_velvet.jpeg",
            options: [
                { label: "Large (25 servings)", price: 1280 },
                { label: "Extra-Large (50 servings)", price: 2200 }
            ]
        },
        "carrot-cake": {
            id: "carrot-cake",
            name: "Carrot Cake (XL)",
            image: "images/cakes/carrot_cake.jpeg",
            options: [
                { label: "Large (25 servings)", price: 1127 },
                { label: "Extra-Large (50 servings)", price: 2127 }
            ]
        },
        "birthday-cake": {
            id: "birthday-cake",
            name: "Custom Birthday Cake",
            image: "images/cakes/birthday_cake.jpeg",
            options: [
                { label: "Small (6 servings)", price: 480 },
                { label: "Medium (15 servings)", price: 850 },
                { label: "Large (30 servings)", price: 1450 },
                { label: "Extra-Large (50 servings)", price: 2400 }
            ]
        },
        "custom-cake-illustration": {
            id: "custom-cake-illustration",
            name: "Custom Illustration Cake",
            image: "images/custom/custom_cake_ilustration.jpeg",
            options: [
                { label: "Custom Quote", price: 950 }
            ]
        },
        "wedding-2tier": {
            id: "wedding-2tier",
            name: "2 Tiers Wedding Cake (100 Servings)",
            image: "images/wedding/two_tier_wedding.jpeg",
            options: [
                { label: "Dulce de Leche & Caramelized Walnuts", price: 9400 },
                { label: "Caramelized Pistachio Upgrade", price: 12420 }
            ]
        },
        "wedding-3tier": {
            id: "wedding-3tier",
            name: "3 Tiers Wedding Cake (150 Servings)",
            image: "images/wedding/three_tiers_wedding.jpeg",
            options: [
                { label: "Dulce de Leche & Caramelized Walnuts", price: 13225 },
                { label: "Caramelized Pistachio Upgrade", price: 16100 }
            ]
        },
        "wedding-4tier": {
            id: "wedding-4tier",
            name: "4 Tiers Wedding Cake (200 Servings)",
            image: "images/wedding/four_tier_wedding.jpeg",
            options: [
                { label: "Dulce de Leche & Caramelized Walnuts", price: 18170 },
                { label: "Caramelized Pistachio Upgrade", price: 21275 }
            ]
        }
    };

    // Determina a qué grupo pertenece la opción consultando los conjuntos con .has()
    function cakeSizeClassifier(choiceLabel) {
        if (small_med_set.has(choiceLabel)) {
            return "Small / Medium Size";
        } else if (large_xlarge_set.has(choiceLabel)) {
            return "Large / Extra-Large Size";
        } else if (wed_options_tier.has(choiceLabel)) {
            return "Wedding Tier Option";
        } else {
            return "Custom Option";
        }
    }

    // Aplica Ley de De Morgan: !(hasContactInfo || hasCakeSpecs) === (!hasContactInfo && !hasCakeSpecs)
    function missingContactDetails(custContactText, sizeAndFillingDetails, cakeNotesText) {
        const hasContactInfo = Boolean(custContactText && custContactText.trim() !== "");
        const hasCakeSpecs = Boolean(
            (sizeAndFillingDetails && sizeAndFillingDetails.trim() !== "") ||
            (cakeNotesText && cakeNotesText.trim() !== "")
        );

        const lacksBothInputs = !hasContactInfo && !hasCakeSpecs;
        return lacksBothInputs;
    }

    function formatAsSlug(textRaw) {
        const titleCake = (textRaw || "")
            .toLowerCase()
            .replace(/^\d+\.\s*/, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        return titleCake;
    }

    function extractCostNum(textPrice) {
        const digitsCleaned = String(textPrice || "0").replace(/[^0-9.]/g, "");
        const readAmount = parseFloat(digitsCleaned);
        return Number.isFinite(readAmount) ? readAmount : 0;
    }

    function formatCurrencyAmt(rawAmt) {
        const numericVal = Number(rawAmt) || 0;
        const hasCents = numericVal % 1 !== 0;
        return "$" + numericVal.toLocaleString("en-US", {
            minimumFractionDigits: hasCents ? 2 : 0,
            maximumFractionDigits: 2
        }) + " MX";
    }

    // Funciones de lectura y guardado en localStorage
    function loadFavCakes() {
        try {
            return JSON.parse(localStorage.getItem(local_brows_keys.fav_list)) || [];
        } catch {
            return [];
        }
    }

    function saveFavCakes(favArr) {
        localStorage.setItem(local_brows_keys.fav_list, JSON.stringify(favArr));
        refreshHeaderBadges();
        syncFavHearts();
        if (document.getElementById("lili-drawer")?.dataset.mode === "favorites") {
            drawFavDrawer();
        }
    }

    function loadOrdCart() {
        try {
            return JSON.parse(localStorage.getItem(local_brows_keys.cart_save)) || [];
        } catch {
            return [];
        }
    }

    function saveOrdCart(cartArr) {
        localStorage.setItem(local_brows_keys.cart_save, JSON.stringify(cartArr));
        refreshHeaderBadges();
        syncContactFormUI();
        if (document.getElementById("lili-drawer")?.dataset.mode === "cart") {
            drawCartDrawer();
        }
    }

    function loadOrdDet() {
        try {
            return JSON.parse(localStorage.getItem(local_brows_keys.order_details)) || {
                sizeAndFilling: "",
                notes: "",
                contact: ""
            };
        } catch {
            return { sizeAndFilling: "", notes: "", contact: "" };
        }
    }

    function saveOrdDet(detObj) {
        localStorage.setItem(local_brows_keys.order_details, JSON.stringify(detObj));
    }

    // Lee los datos de una tarjeta HTML si el pastel aún no está registrado en el catálogo
    function parseCakeCard(cardBox) {
        const orderLink = cardBox.querySelector('a[href*="cake="]');
        let cakeKey = "";
        if (orderLink) {
            try {
                const parsedUrl = new URL(orderLink.getAttribute("href"), window.location.href);
                cakeKey = parsedUrl.searchParams.get("cake") || "";
            } catch {
                cakeKey = "";
            }
        }
        const headingEl = cardBox.querySelector(".content h3");
        const titleCake = headingEl ? headingEl.textContent.replace(/^\d+\.\s*/, "").trim() : "Custom Cake";
        if (!cakeKey) cakeKey = formatAsSlug(titleCake);

        if (lili_cakes_catalog[cakeKey]) return lili_cakes_catalog[cakeKey];

        const imgEl = cardBox.querySelector(".image img");
        const imgSrc = imgEl ? imgEl.getAttribute("src") : "images/cakes/pistacho_cake.jpeg";
        const sizeOpts = [];

        cardBox.querySelectorAll(".price-list p").forEach((priceRow) => {
            const rowText = priceRow.textContent.trim();
            const priceMatch = rowText.match(/^(.*?):\s*\$?([\d,]+(?:\.\d+)?)/);
            if (priceMatch) {
                sizeOpts.push({
                    label: priceMatch[1].trim(),
                    price: extractCostNum(priceMatch[2])
                });
            }
        });

        if (sizeOpts.length === 0) {
            const singlePriceEl = cardBox.querySelector(".price");
            const baseAmt = singlePriceEl ? extractCostNum(singlePriceEl.firstChild?.textContent || singlePriceEl.textContent) : 0;
            sizeOpts.push({ label: "Standard", price: baseAmt });
        }

        const cakeRecord = { id: cakeKey, name: titleCake, image: imgSrc, options: sizeOpts };
        lili_cakes_catalog[cakeKey] = cakeRecord;
        return cakeRecord;
    }

    function switchFavCake(cakeRecord) {
        const curFavs = loadFavCakes();
        const alreadyFav = curFavs.some((favItem) => favItem.id === cakeRecord.id);
        const nextFavs = alreadyFav
            ? curFavs.filter((favItem) => favItem.id !== cakeRecord.id)
            : [
                ...curFavs,
                {
                    id: cakeRecord.id,
                    name: cakeRecord.name,
                    image: cakeRecord.image,
                    defaultOption: cakeRecord.options[0] || { label: "Standard", price: 0 }
                }
            ];
        saveFavCakes(nextFavs);
    }

    function appendOrdItem(cakeKey, optIdx = 0, itemQty = 1) {
        const cakeData = lili_cakes_catalog[cakeKey];
        if (!cakeData) return;
        const chosenOpt = cakeData.options[optIdx] || cakeData.options[0] || { label: "Standard", price: 0 };
        const curCart = loadOrdCart();

        const foundIdx = curCart.findIndex(
            (cartItem) => cartItem.cakeId === cakeData.id && cartItem.optionLabel === chosenOpt.label
        );

        if (foundIdx > -1) {
            curCart[foundIdx].qty += itemQty;
        } else {
            curCart.push({
                key: `${cakeData.id}__${chosenOpt.label}`,
                cakeId: cakeData.id,
                name: cakeData.name,
                image: cakeData.image,
                optionLabel: chosenOpt.label,
                unitPrice: Number(chosenOpt.price) || 0,
                qty: itemQty
            });
        }
        saveOrdCart(curCart);
    }

    function adjustItemQty(itemKey, stepDelta) {
        const curCart = loadOrdCart();
        const itemIdx = curCart.findIndex((cartItem) => cartItem.key === itemKey);
        if (itemIdx === -1) return;
        curCart[itemIdx].qty += stepDelta;
        if (curCart[itemIdx].qty <= 0) {
            curCart.splice(itemIdx, 1);
        }
        saveOrdCart(curCart);
    }

    function calcCartTotal(cartArr = loadOrdCart()) {
        return cartArr.reduce((accSum, cartItem) => accSum + (Number(cartItem.unitPrice) || 0) * (Number(cartItem.qty) || 1), 0);
    }

    // Arma el resumen del pedido y los campos que se envían a Formspree
    function buildOrdPayload(extraDet = {}) {
        const curCart = loadOrdCart();
        const totalCost = calcCartTotal(curCart);
        const detObj = { ...loadOrdDet(), ...extraDet };

        const itemsSummary = curCart.length > 0
            ? curCart.map((cartItem) => {
                const sizeGroup = cakeSizeClassifier(cartItem.optionLabel);
                return `${cartItem.name} [${cartItem.optionLabel} - ${sizeGroup}] x${cartItem.qty} (${formatCurrencyAmt(cartItem.unitPrice * cartItem.qty)})`;
            }).join(" | ")
            : "Custom selection";

        const fullSummary = [
            `Items: ${itemsSummary}`,
            detObj.sizeAndFilling ? `Size & Filling: ${detObj.sizeAndFilling}` : "",
            detObj.notes ? `Specs/Notes: ${detObj.notes}` : "",
            detObj.contact ? `Contact: ${detObj.contact}` : "",
            `Total: ${formatCurrencyAmt(totalCost)}`
        ].filter(Boolean).join(" || ");

        return {
            order_details: fullSummary,
            size_and_filling: detObj.sizeAndFilling || "",
            custom_notes: detObj.notes || "",
            customer_contact: detObj.contact || "",
            estimated_total: formatCurrencyAmt(totalCost)
        };
    }

    async function postOrdFormspree(ordPayload) {
        const formData = new FormData();
        Object.entries(ordPayload).forEach(([fieldKey, fieldVal]) => {
            formData.append(fieldKey, fieldVal);
        });

        const serverRes = await fetch(form_endpoint_sub, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" }
        });

        if (!serverRes.ok) {
            throw new Error("Formspree submission failed");
        }
    }

    // Crea y controla el panel lateral para favoritos y pedido actual
    function initSideDrawer() {
        if (document.getElementById("lili-drawer")) return;

        const drawerStyle = document.createElement("style");
        drawerStyle.textContent = `
            #lili-drawer-backdrop {
                position: fixed; inset: 0; background: rgba(0,0,0,0.45);
                z-index: 9998; display: none;
            }
            #lili-drawer-backdrop.open { display: block; }
            #lili-drawer {
                position: fixed; top: 0; right: -440px; width: 100%; max-width: 420px;
                height: 100vh; background: #fff; z-index: 9999;
                box-shadow: -6px 0 24px rgba(0,0,0,0.15);
                transition: right 0.25s ease; display: flex; flex-direction: column;
            }
            #lili-drawer.open { right: 0; }
            .lili-drawer-head {
                display: flex; justify-content: space-between; align-items: center;
                padding: 1.8rem 2rem; border-bottom: 1px solid #e6e2e2; background: #f4f8fb;
            }
            .lili-drawer-head h2 { font-size: 2rem; color: #3b6e8c; margin: 0; }
            .lili-drawer-close {
                background: none; border: none; font-size: 2.4rem; cursor: pointer; color: #4b7d9e;
            }
            .lili-drawer-body {
                flex: 1; overflow-y: auto; padding: 1.6rem 2rem;
            }
            .lili-item-card {
                display: flex; gap: 1.2rem; align-items: center;
                padding: 1rem 0; border-bottom: 1px solid #eef2f6;
            }
            .lili-item-card img {
                width: 60px; height: 60px; object-fit: cover; border-radius: 8px;
            }
            .lili-item-info { flex: 1; }
            .lili-item-title { font-size: 1.5rem; font-weight: 600; color: #3b6e8c; }
            .lili-item-sub { font-size: 1.3rem; color: #6ba3c7; }
            .lili-item-price { font-size: 1.45rem; font-weight: 700; color: #4b7d9e; margin-top: 0.2rem; }
            .lili-qty-controls { display: flex; align-items: center; gap: 0.6rem; }
            .lili-qty-btn {
                width: 26px; height: 26px; border: 1px solid #6ba3c7; background: #f4f8fb;
                color: #3b6e8c; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 1.4rem;
            }
            .lili-specs-box {
                margin-top: 1.4rem; padding-top: 1.2rem; border-top: 1px dashed #c8dceb;
                display: flex; flex-direction: column; gap: 0.9rem;
            }
            .lili-specs-box label {
                font-size: 1.35rem; font-weight: 600; color: #3b6e8c;
            }
            .lili-input, .lili-textarea {
                width: 100%; padding: 0.85rem 1rem; border: 1px solid #c8dceb;
                border-radius: 8px; font-size: 1.35rem; font-family: inherit; color: #3b6e8c;
            }
            .lili-input:focus, .lili-textarea:focus {
                outline: none; border-color: #4b7d9e;
            }
            .lili-drawer-foot {
                padding: 1.6rem 2rem; border-top: 1px solid #e6e2e2; background: #f9fbfd;
            }
            .lili-total-row {
                display: flex; justify-content: space-between; align-items: center;
                font-size: 1.8rem; font-weight: 700; margin-bottom: 1rem; color: #3b6e8c;
            }
            .lili-total-row span:last-child { color: #4b7d9e; }
            .lili-action-btn {
                display: block; width: 100%; text-align: center; padding: 1rem 1.4rem;
                background: #4b7d9e; color: #fff; border: none; border-radius: 999px;
                font-size: 1.5rem; font-weight: 600; cursor: pointer; text-decoration: none;
                margin-top: 0.6rem;
            }
            .lili-action-btn:hover { background: #3b6e8c; }
            .lili-secondary-btn {
                background: #fff; color: #4b7d9e; border: 1px solid #4b7d9e;
            }
            .lili-secondary-btn:hover {
                background: #f4f8fb; color: #3b6e8c;
            }
            .lili-status-msg {
                margin-top: 1rem; padding: 1.1rem 1.2rem; border-radius: 10px;
                background: #f4f8fb; border: 1px solid #4b7d9e; color: #3b6e8c;
                font-size: 1.4rem; font-weight: 600; line-height: 1.4;
            }
            .lili-badge {
                display: inline-flex; align-items: center; justify-content: center;
                min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px;
                background: #4b7d9e; color: #fff; font-size: 1.1rem; font-weight: 700;
                margin-left: 4px; vertical-align: top;
            }
            .fa-heart.is-fav { color: #4b7d9e !important; }
        `;
        document.head.appendChild(drawerStyle);

        const backdropEl = document.createElement("div");
        backdropEl.id = "lili-drawer-backdrop";
        backdropEl.addEventListener("click", closeSideDrawer);

        const drawerEl = document.createElement("aside");
        drawerEl.id = "lili-drawer";
        drawerEl.innerHTML = `
            <div class="lili-drawer-head">
                <h2 id="lili-drawer-title">Order</h2>
                <button type="button" class="lili-drawer-close" id="lili-drawer-close" aria-label="Close">&times;</button>
            </div>
            <div class="lili-drawer-body" id="lili-drawer-body"></div>
            <div class="lili-drawer-foot" id="lili-drawer-foot"></div>
        `;

        document.body.appendChild(backdropEl);
        document.body.appendChild(drawerEl);
        drawerEl.querySelector("#lili-drawer-close").addEventListener("click", closeSideDrawer);
    }

    function openSideDrawer(viewMode) {
        initSideDrawer();
        const drawerEl = document.getElementById("lili-drawer");
        const backdropEl = document.getElementById("lili-drawer-backdrop");
        drawerEl.dataset.mode = viewMode;
        if (viewMode === "favorites") {
            drawFavDrawer();
        } else {
            drawCartDrawer();
        }
        drawerEl.classList.add("open");
        backdropEl.classList.add("open");
    }

    function closeSideDrawer() {
        document.getElementById("lili-drawer")?.classList.remove("open");
        document.getElementById("lili-drawer-backdrop")?.classList.remove("open");
    }

    function drawFavDrawer() {
        const titleEl = document.getElementById("lili-drawer-title");
        const bodyEl = document.getElementById("lili-drawer-body");
        const footEl = document.getElementById("lili-drawer-foot");
        const curFavs = loadFavCakes();

        titleEl.textContent = `Favorite Cakes (${curFavs.length})`;

        if (curFavs.length === 0) {
            bodyEl.innerHTML = `<p style="font-size:1.5rem;color:#666;">Tap the heart icon on any cake to save it to your favorites.</p>`;
            footEl.innerHTML = `<a href="made-to-order.html" class="lili-action-btn">Browse Cakes</a>`;
            return;
        }

        bodyEl.innerHTML = curFavs.map((favItem) => {
            const cakeData = lili_cakes_catalog[favItem.id];
            const startPrice = cakeData?.options?.[0]?.price ?? favItem.defaultOption?.price ?? 0;
            return `
                <div class="lili-item-card">
                    <img src="${favItem.image}" alt="${favItem.name}">
                    <div class="lili-item-info">
                        <div class="lili-item-title">${favItem.name}</div>
                        <div class="lili-item-price">From ${formatCurrencyAmt(startPrice)}</div>
                        <div style="margin-top:0.5rem;display:flex;gap:0.8rem;">
                            <button type="button" class="lili-qty-btn" style="width:auto;padding:0 10px;color:#3b6e8c;border-color:#4b7d9e;" data-add-fav="${favItem.id}">+ Add to Order</button>
                            <button type="button" class="lili-qty-btn" style="width:auto;padding:0 10px;" data-remove-fav="${favItem.id}">Remove</button>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        bodyEl.querySelectorAll("[data-add-fav]").forEach((actionBtn) => {
            actionBtn.addEventListener("click", () => {
                appendOrdItem(actionBtn.dataset.addFav, 0, 1);
                openSideDrawer("cart");
            });
        });

        bodyEl.querySelectorAll("[data-remove-fav]").forEach((actionBtn) => {
            actionBtn.addEventListener("click", () => {
                saveFavCakes(loadFavCakes().filter((favItem) => favItem.id !== actionBtn.dataset.removeFav));
            });
        });

        footEl.innerHTML = `<button type="button" class="lili-action-btn" id="lili-go-cart">View Current Order</button>`;
        footEl.querySelector("#lili-go-cart").addEventListener("click", () => openSideDrawer("cart"));
    }

    function drawCartDrawer() {
        const titleEl = document.getElementById("lili-drawer-title");
        const bodyEl = document.getElementById("lili-drawer-body");
        const footEl = document.getElementById("lili-drawer-foot");
        const curCart = loadOrdCart();
        const totalCost = calcCartTotal(curCart);
        const detObj = loadOrdDet();

        titleEl.textContent = "Your Order";

        if (curCart.length === 0) {
            bodyEl.innerHTML = `
                <p style="font-size:1.5rem;color:#666;">Your order is currently empty. Add cakes from the menu to start your order.</p>
                <div id="lili-drawer-status"></div>
            `;
            footEl.innerHTML = `<a href="made-to-order.html" class="lili-action-btn">Browse Cakes</a>`;
            return;
        }

        const itemsHtml = curCart.map((cartItem) => {
            const sizeGroup = cakeSizeClassifier(cartItem.optionLabel);
            return `
                <div class="lili-item-card">
                    <img src="${cartItem.image}" alt="${cartItem.name}">
                    <div class="lili-item-info">
                        <div class="lili-item-title">${cartItem.name}</div>
                        <div class="lili-item-sub">${cartItem.optionLabel} · ${sizeGroup}</div>
                        <div class="lili-item-price">${formatCurrencyAmt(cartItem.unitPrice * cartItem.qty)}</div>
                    </div>
                    <div class="lili-qty-controls">
                        <button type="button" class="lili-qty-btn" data-dec="${cartItem.key}">-</button>
                        <span style="font-size:1.5rem;min-width:18px;text-align:center;">${cartItem.qty}</span>
                        <button type="button" class="lili-qty-btn" data-inc="${cartItem.key}">+</button>
                    </div>
                </div>
            `;
        }).join("");

        bodyEl.innerHTML = `
            ${itemsHtml}
            <div class="lili-specs-box">
                <label for="lili-size-filling">Desired Size & Filling</label>
                <input type="text" id="lili-size-filling" class="lili-input"
                    placeholder="e.g. Medium, dulce de leche or caramelized pistachio filling"
                    value="${detObj.sizeAndFilling.replace(/"/g, "&quot;")}">

                <label for="lili-cake-specs">Cake Specifications</label>
                <textarea id="lili-cake-specs" class="lili-textarea" rows="3"
                    placeholder="Describe custom cake design, colors, dedication message, or event date...">${detObj.notes}</textarea>

                <label for="lili-customer-contact">Phone or Email Contact</label>
                <input type="text" id="lili-customer-contact" class="lili-input"
                    placeholder="e.g. 867 000 0000 or name@example.com"
                    value="${detObj.contact.replace(/"/g, "&quot;")}">
            </div>
            <div id="lili-drawer-status"></div>
        `;

        const fillingInput = bodyEl.querySelector("#lili-size-filling");
        const notesInput = bodyEl.querySelector("#lili-cake-specs");
        const contactInput = bodyEl.querySelector("#lili-customer-contact");

        const syncTypedSpecs = () => {
            saveOrdDet({
                sizeAndFilling: fillingInput.value,
                notes: notesInput.value,
                contact: contactInput.value
            });
            syncContactFormUI();
        };

        fillingInput.addEventListener("input", syncTypedSpecs);
        notesInput.addEventListener("input", syncTypedSpecs);
        contactInput.addEventListener("input", syncTypedSpecs);

        bodyEl.querySelectorAll("[data-dec]").forEach((decBtn) =>
            decBtn.addEventListener("click", () => adjustItemQty(decBtn.dataset.dec, -1))
        );
        bodyEl.querySelectorAll("[data-inc]").forEach((incBtn) =>
            incBtn.addEventListener("click", () => adjustItemQty(incBtn.dataset.inc, 1))
        );

        footEl.innerHTML = `
            <div class="lili-total-row">
                <span>Total:</span>
                <span>${formatCurrencyAmt(totalCost)}</span>
            </div>
            <button type="button" class="lili-action-btn" id="lili-send-drawer-order">Send Order</button>
            <button type="button" class="lili-action-btn lili-secondary-btn" id="lili-clear-cart">Clear Order</button>
        `;

        const submitBtn = footEl.querySelector("#lili-send-drawer-order");
        submitBtn.addEventListener("click", async () => {
            syncTypedSpecs();
            const statusBanner = document.getElementById("lili-drawer-status");

            // Si faltan tanto contacto como especificaciones, regresa sin enviar el pedido
            if (missingContactDetails(contactInput.value, fillingInput.value, notesInput.value)) {
                if (statusBanner) {
                    statusBanner.innerHTML = `<div class="lili-status-msg">Please enter contact info or cake specifications before sending your order.</div>`;
                }
                contactInput.focus();
                return;
            }

            const ordPayload = buildOrdPayload();

            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";

            try {
                await postOrdFormspree(ordPayload);
                saveOrdCart([]);
                saveOrdDet({ sizeAndFilling: "", notes: "", contact: "" });
                drawCartDrawer();
                const freshStatusBanner = document.getElementById("lili-drawer-status");
                if (freshStatusBanner) {
                    freshStatusBanner.innerHTML = `<div class="lili-status-msg">${order_success_msg}</div>`;
                }
            } catch {
                if (statusBanner) {
                    statusBanner.innerHTML = `<div class="lili-status-msg">Could not send the order right now. Please try again.</div>`;
                }
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Order";
            }
        });

        footEl.querySelector("#lili-clear-cart").addEventListener("click", () => saveOrdCart([]));
    }

    function cleanProfileIcons() {
        document.querySelectorAll("header .icons .fa-user").forEach((iconEl) => iconEl.remove());
    }

    function refreshHeaderBadges() {
        const favTotal = loadFavCakes().length;
        const cartTotal = loadOrdCart().reduce((accSum, cartItem) => accSum + (Number(cartItem.qty) || 1), 0);

        document.querySelectorAll("header .icons").forEach((iconsBox) => {
            const heartIcon = iconsBox.querySelector(".fa-heart");
            const cartIcon = iconsBox.querySelector(".fa-shopping-cart");

            if (heartIcon) {
                heartIcon.style.cursor = "pointer";
                let countBadge = heartIcon.querySelector(".lili-badge");
                if (!countBadge) {
                    countBadge = document.createElement("span");
                    countBadge.className = "lili-badge";
                    heartIcon.appendChild(countBadge);
                }
                countBadge.textContent = favTotal;
                countBadge.style.display = favTotal > 0 ? "inline-flex" : "none";
            }

            if (cartIcon) {
                cartIcon.style.cursor = "pointer";
                let countBadge = cartIcon.querySelector(".lili-badge");
                if (!countBadge) {
                    countBadge = document.createElement("span");
                    countBadge.className = "lili-badge";
                    cartIcon.appendChild(countBadge);
                }
                countBadge.textContent = cartTotal;
                countBadge.style.display = cartTotal > 0 ? "inline-flex" : "none";
            }
        });
    }

    function syncFavHearts() {
        const favIdSet = new Set(loadFavCakes().map((favItem) => favItem.id));
        document.querySelectorAll(".products .box").forEach((cardBox) => {
            const cakeRecord = parseCakeCard(cardBox);
            const heartBtn = cardBox.querySelector(".image .icons .fa-heart");
            if (heartBtn) {
                heartBtn.classList.toggle("is-fav", favIdSet.has(cakeRecord.id));
            }
        });
    }

    // Conecta botones de cada tarjeta de pastel y del menú superior
    function bindCakeCards() {
        document.querySelectorAll(".products .box").forEach((cardBox) => {
            const cakeRecord = parseCakeCard(cardBox);
            const heartBtn = cardBox.querySelector(".image .icons .fa-heart");
            const addOrderBtn = cardBox.querySelector(".image .icons .cart-btn");

            if (heartBtn) {
                heartBtn.addEventListener("click", (evt) => {
                    evt.preventDefault();
                    switchFavCake(cakeRecord);
                });
            }

            if (addOrderBtn) {
                addOrderBtn.addEventListener("click", (evt) => {
                    evt.preventDefault();
                    appendOrdItem(cakeRecord.id, 0, 1);
                    openSideDrawer("cart");
                });
            }
        });
    }

    function bindNavIcons() {
        document.querySelectorAll("header .icons").forEach((iconsBox) => {
            const heartIcon = iconsBox.querySelector(".fa-heart");
            const cartIcon = iconsBox.querySelector(".fa-shopping-cart");

            if (heartIcon) {
                heartIcon.addEventListener("click", (evt) => {
                    evt.preventDefault();
                    openSideDrawer("favorites");
                });
            }

            if (cartIcon) {
                cartIcon.addEventListener("click", (evt) => {
                    evt.preventDefault();
                    openSideDrawer("cart");
                });
            }
        });
    }

    // Sincroniza selectores, resumen, total y envío del formulario en contact.html
    function syncContactFormUI() {
        const cakeDropdown = document.getElementById("cake-select");
        const sizeDropdown = document.getElementById("size-select");
        const totalDisplay = document.getElementById("total-price");
        const hiddenSummary = document.getElementById("order-summary");
        const summaryBox = document.getElementById("bag-summary-box");
        const contactForm = document.querySelector("section.contact form");

        if (contactForm && !contactForm.dataset.confirmationBound) {
            contactForm.dataset.confirmationBound = "true";
            contactForm.addEventListener("submit", async (evt) => {
                evt.preventDefault();
                const contactField = contactForm.querySelector('input[name="customer_contact"]');
                const notesField = contactForm.querySelector('textarea[name="custom_notes"]');
                const detObj = loadOrdDet();

                let feedbackBox = document.getElementById("lili-form-confirmation");
                if (!feedbackBox) {
                    feedbackBox = document.createElement("div");
                    feedbackBox.id = "lili-form-confirmation";
                    feedbackBox.className = "lili-status-msg";
                    contactForm.appendChild(feedbackBox);
                }

                if (missingContactDetails(contactField?.value, detObj.sizeAndFilling, notesField?.value)) {
                    feedbackBox.textContent = "Please enter contact info or cake specifications before sending your order.";
                    contactField?.focus();
                    return;
                }

                if (notesField && detObj.sizeAndFilling) {
                    notesField.value = `Size & Filling: ${detObj.sizeAndFilling}\n${notesField.value}`.trim();
                }

                const formData = new FormData(contactForm);
                try {
                    const postRes = await fetch(contactForm.action || form_endpoint_sub, {
                        method: "POST",
                        body: formData,
                        headers: { Accept: "application/json" }
                    });
                    if (!postRes.ok) throw new Error("Submit error");

                    saveOrdCart([]);
                    saveOrdDet({ sizeAndFilling: "", notes: "", contact: "" });
                    contactForm.reset();
                    refreshContactTotal();
                    feedbackBox.textContent = order_success_msg;
                } catch {
                    feedbackBox.textContent = "Could not send the order right now. Please try again.";
                }
            });
        }

        if (!cakeDropdown || !sizeDropdown || !totalDisplay) return;

        if (cakeDropdown.options.length === 0) {
            Object.values(lili_cakes_catalog).forEach((cakeData) => {
                const optEl = document.createElement("option");
                optEl.value = cakeData.id;
                optEl.textContent = cakeData.name;
                cakeDropdown.appendChild(optEl);
            });

            const urlParams = new URLSearchParams(window.location.search);
            const preselectedId = urlParams.get("cake");
            if (preselectedId && lili_cakes_catalog[preselectedId]) {
                cakeDropdown.value = preselectedId;
            }
        }

        function loadSizeOptions() {
            const chosenCake = lili_cakes_catalog[cakeDropdown.value];
            sizeDropdown.innerHTML = "";
            if (!chosenCake) return;
            chosenCake.options.forEach((sizeOpt, optIdx) => {
                const optEl = document.createElement("option");
                optEl.value = String(optIdx);
                optEl.textContent = `${sizeOpt.label} — ${formatCurrencyAmt(sizeOpt.price)}`;
                sizeDropdown.appendChild(optEl);
            });
        }

        if (!cakeDropdown.dataset.bound) {
            cakeDropdown.dataset.bound = "true";
            loadSizeOptions();
            cakeDropdown.addEventListener("change", () => {
                loadSizeOptions();
                refreshContactTotal();
            });
            sizeDropdown.addEventListener("change", refreshContactTotal);
        }

        function refreshContactTotal() {
            const curCart = loadOrdCart();
            const cartSubtotal = calcCartTotal(curCart);
            const detObj = loadOrdDet();

            const chosenCake = lili_cakes_catalog[cakeDropdown.value];
            const chosenOpt = chosenCake?.options?.[Number(sizeDropdown.value) || 0];
            const dropdownPrice = Number(chosenOpt?.price) || 0;

            const displayedTotal = curCart.length > 0 ? cartSubtotal : dropdownPrice;
            totalDisplay.textContent = formatCurrencyAmt(displayedTotal);

            if (summaryBox) {
                if (curCart.length > 0 || detObj.sizeAndFilling || detObj.notes) {
                    summaryBox.style.display = "block";
                    const summaryLines = curCart.map(
                        (cartItem) => `• ${cartItem.name} (${cartItem.optionLabel}) x${cartItem.qty} = ${formatCurrencyAmt(cartItem.unitPrice * cartItem.qty)}`
                    );
                    if (detObj.sizeAndFilling) summaryLines.push(`• Size & Filling: ${detObj.sizeAndFilling}`);
                    if (detObj.notes) summaryLines.push(`• Specifications: ${detObj.notes}`);
                    summaryBox.innerHTML = `<strong>Items in Order:</strong><br>` + summaryLines.join("<br>");
                } else {
                    summaryBox.style.display = "none";
                    summaryBox.innerHTML = "";
                }
            }

            if (hiddenSummary) {
                hiddenSummary.value = buildOrdPayload().order_details;
            }
        }

        refreshContactTotal();
    }

    // Inicializa la aplicación al cargar el DOM
    document.addEventListener("DOMContentLoaded", () => {
        cleanProfileIcons();
        bindCakeCards();
        bindNavIcons();
        syncFavHearts();
        refreshHeaderBadges();
        syncContactFormUI();
    });
})();