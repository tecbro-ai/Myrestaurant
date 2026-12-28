const dishes = [
  { id: "kelewele", name: "Kelewele", category: "To begin", description: "Ripe plantain tossed with ginger, pepper & warm spices.", price: 25, image: "Menu_images/kelewele.webp", imageAlt: "Spiced kelewele plantain" },
  { id: "waakye", name: "Waakye bowl", category: "Rice & beans", description: "Waakye, gari, spaghetti, boiled egg & house shito.", price: 55, image: "Menu_images/waakye bowl.webp", imageAlt: "Waakye bowl with sides" },
  { id: "jollof", name: "Ghana jollof & chicken", category: "Rice & beans", description: "Party-style jollof with grilled chicken, slaw & shito.", price: 68, image: "Menu_images/jollof.jpeg", imageAlt: "Ghana jollof rice with grilled chicken" },
  { id: "banku-tilapia", name: "Banku & grilled tilapia", category: "From the grill", description: "Smoky whole tilapia, fresh pepper sauce & sliced onions.", price: 115, image: "Menu_images/Banku-and-Tilapia.jpg", imageAlt: "Banku and grilled tilapia" },
  { id: "fufu-light-soup", name: "Fufu & light soup", category: "Local favorites", description: "Hand-pounded fufu with tomato light soup and goat.", price: 95, image: "Menu_images/fufu.jpg", imageAlt: "Fufu and light soup" },
  { id: "red-red", name: "Red red", category: "Local favorites", description: "Black-eyed pea stew with ripe fried plantain.", price: 55, image: "Menu_images/red red.jpg", imageAlt: "Red red stew with fried plantain" },
  { id: "kenkey-fish", name: "Kenkey & fried fish", category: "From the coast", description: "Fermented corn kenkey, crispy fish, pepper & onions.", price: 65, image: "Menu_images/kenkey.jpg", imageAlt: "Kenkey and fried fish" },
  { id: "omo-tuo", name: "Omo tuo & groundnut soup", category: "Local favorites", description: "Soft rice balls in rich groundnut soup with chicken.", price: 78, image: "Menu_images/omo tuo.webp", imageAlt: "Omo tuo with groundnut soup" },
  { id: "yam-kontomire", name: "Yam & kontomire stew", category: "From the garden", description: "Boiled yam with cocoyam-leaf stew, egg & smoked fish.", price: 62, image: "Menu_images/yam.jpg", imageAlt: "Yam and kontomire stew" }
];

    const cart = new Map();
    const currencyFormatter = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" });
    const money = amount => currencyFormatter.format(amount);
    const menuGrid = document.getElementById("menu-grid");
    const cartContent = document.getElementById("cart-content");
    const countBadge = document.getElementById("cart-count");

    menuGrid.innerHTML = dishes.map(dish => `
      <article class="menu-card${dish.image ? " has-dish-image" : ""}">
        ${dish.image ? `
          <div class="dish-image">
            <img src="${dish.image}" alt="${dish.imageAlt || dish.name}">
          </div>` : ""}
        <div class="dish-top"><h2>${dish.name}</h2><span class="dish-price">${money(dish.price)}</span></div>
        <p class="dish-category">${dish.category}</p>
        <p class="dish-description">${dish.description}</p>
        <button class="add-button" type="button" data-add="${dish.id}"><span aria-hidden="true">＋</span> Add to cart</button>
      </article>
    `).join("");

    function renderCart() {
      const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
      countBadge.textContent = count;
      countBadge.setAttribute("aria-label", `${count} ${count === 1 ? "item" : "items"} in cart`);

      if (count === 0) {
        cartContent.innerHTML = `
          <div class="empty-cart">
            <p>Your cart is waiting for something delicious.</p>
            <button class="button" type="button" data-page="menu">Browse the menu <span aria-hidden="true">→</span></button>
          </div>`;
        return;
      }

      const rows = dishes.filter(dish => cart.has(dish.id)).map(dish => {
        const quantity = cart.get(dish.id);
        return `
          <div class="cart-row">
            <div><div class="cart-item-name">${dish.name}</div><div class="cart-item-price">${money(dish.price)} each</div></div>
            <div class="quantity-controls" aria-label="${dish.name} quantity">
              <button type="button" data-quantity="-1" data-id="${dish.id}" aria-label="Remove one ${dish.name}">−</button>
              <span>${quantity}</span>
              <button type="button" data-quantity="1" data-id="${dish.id}" aria-label="Add one ${dish.name}">+</button>
            </div>
            <button class="remove-button" type="button" data-remove="${dish.id}" aria-label="Remove ${dish.name} from cart">×</button>
          </div>`;
      }).join("");
      const total = dishes.reduce((sum, dish) => sum + dish.price * (cart.get(dish.id) || 0), 0);

      cartContent.innerHTML = `
        <div class="cart-items">${rows}</div>
        <div class="cart-total"><span>Subtotal</span><strong>${money(total)}</strong></div>
        <div class="cart-actions">
          <button class="text-button" type="button" data-clear>Clear cart</button>
          <button class="button" type="button" data-checkout>Continue to checkout <span aria-hidden="true">→</span></button>
        </div>
        <p class="checkout-note">Checkout is a demo — no payment will be processed.</p>`;
    }

    function showPage(pageId) {
      const page = document.getElementById(pageId);
      if (!page) return;
      document.querySelectorAll(".page").forEach(section => {
        section.classList.toggle("is-active", section === page);
      });
      document.querySelectorAll(".nav-link").forEach(link => {
        if (link.dataset.page === pageId) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      if (window.location.hash !== `#${pageId}`) history.replaceState(null, "", `#${pageId}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document.addEventListener("click", event => {
      const pageLink = event.target.closest("[data-page]");
      if (pageLink) {
        event.preventDefault();
        showPage(pageLink.dataset.page);
        return;
      }

      const target = event.target.closest("button");
      if (!target) return;

      if (target.dataset.add) {
        const id = target.dataset.add;
        cart.set(id, (cart.get(id) || 0) + 1);
        renderCart();
        target.textContent = "Added ✓";
        window.setTimeout(() => {
          if (target.isConnected) target.innerHTML = '<span aria-hidden="true">＋</span> Add to cart';
        }, 1000);
      } else if (target.dataset.quantity) {
        const id = target.dataset.id;
        const next = (cart.get(id) || 0) + Number(target.dataset.quantity);
        if (next <= 0) cart.delete(id);
        else cart.set(id, next);
        renderCart();
      } else if (target.dataset.remove) {
        cart.delete(target.dataset.remove);
        renderCart();
      } else if (target.hasAttribute("data-clear")) {
        cart.clear();
        renderCart();
      } else if (target.hasAttribute("data-checkout")) {
        window.alert("Thanks for stopping by! Online checkout is coming soon.");
      }
    });

    document.getElementById("year").textContent = new Date().getFullYear();
    const initialPage = window.location.hash.slice(1);
    if (["home", "menu", "about", "cart"].includes(initialPage)) showPage(initialPage);
    renderCart();
