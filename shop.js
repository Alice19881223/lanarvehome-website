const products = {
  santal: { name: "Santal & Amber", notes: "Sandalwood · Amber · Vanilla", price: 36, description: "Soft sandalwood and warm amber with a trace of vanilla." },
  fig: { name: "Wild Fig", notes: "Fig leaf · Green fig · Woods", price: 36, description: "Green fig leaf opens into ripe fruit and a soft woody finish." },
  cedar: { name: "Cedar Dusk", notes: "Cedarwood · Clove · Resin", price: 38, description: "Dry cedarwood, a little clove, and the warmth of resin." }
};

const formatPrice = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const price = amount => formatPrice.format(amount);
const bagDialog = document.querySelector("#bag-dialog");
const productDialog = document.querySelector("#product-dialog");
const bagItems = document.querySelector("#bag-items");
const bagSummary = document.querySelector("#bag-summary");
const bagCount = document.querySelector("#bag-count");
const storageKey = "lanarve-bag";
const quantities = {};

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const id of Object.keys(products)) {
    if (Number.isSafeInteger(saved?.[id]) && saved[id] > 0 && saved[id] <= 99) {
      quantities[id] = saved[id];
    }
  }
} catch {
  // The bag remains available for this session when browser storage is unavailable.
}

document.querySelector("#products").innerHTML = Object.entries(products).map(([id, product]) => `
  <article class="product">
    <button class="product-image" type="button" data-detail="${id}" aria-label="View ${product.name}">
      <img src="assets/${id}.webp" alt="${product.name} candle" loading="lazy" width="500" height="565">
    </button>
    <div class="product-title"><h3>${product.name}</h3><span>${price(product.price)}</span></div>
    <p>${product.notes}</p>
    <button class="button" type="button" data-add="${id}" aria-label="Add ${product.name} to bag">Add to bag <span aria-hidden="true">+</span></button>
  </article>`).join("");

function renderBag() {
  const entries = Object.entries(quantities);
  bagCount.textContent = entries.reduce((count, [, quantity]) => count + quantity, 0);
  bagItems.innerHTML = entries.map(([id, quantity]) => `
    <div class="bag-line">
      <div><strong>${products[id].name}</strong><br>${price(products[id].price * quantity)}</div>
      <div class="quantity">
        <button type="button" data-change="-1" data-id="${id}" aria-label="Remove one ${products[id].name}">−</button>
        <span>${quantity}</span>
        <button type="button" data-change="1" data-id="${id}" aria-label="Add one ${products[id].name}">${quantity === 99 ? "Max" : "+"}</button>
      </div>
    </div>`).join("") || "<p>Your bag is empty.</p>";
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  bagSummary.innerHTML = total ? `<div class="total"><strong>Subtotal</strong><span>${price(total)}</span></div>
    <p>Checkout is currently unavailable.</p>` : "";
}

function changeQuantity(id, delta) {
  const quantity = Math.min(99, (quantities[id] || 0) + delta);
  if (quantity <= 0) {
    delete quantities[id];
  } else {
    quantities[id] = quantity;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(quantities));
  } catch {
    // In-memory quantities still work.
  }
  renderBag();
}

function showProduct(id) {
  const product = products[id];
  productDialog.innerHTML = `
    <div class="dialog-header"><h2 id="product-title">${product.name}</h2>
      <button class="close" type="button" aria-label="Close product">×</button></div>
    <img class="detail-image" src="assets/${id}.webp" alt="${product.name} candle">
    <p>${product.description}</p>
    <p>${product.notes}</p>
    <button class="button" type="button" data-add="${id}">Add to bag · ${price(product.price)}</button>`;
  productDialog.showModal();
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const { detail, add, change, id } = button.dataset;
  if (detail) showProduct(detail);
  if (add) {
    changeQuantity(add, 1);
    if (productDialog.open) productDialog.close();
    bagDialog.showModal();
  }
  if (change) {
    changeQuantity(id, Number(change));
    bagItems.querySelector(`[data-id="${id}"][data-change="${change}"]`)?.focus();
    if (!quantities[id]) bagDialog.querySelector(".close").focus();
  }
  if (button.matches(".bag-button")) bagDialog.showModal();
  if (button.matches(".close")) button.closest("dialog").close();
});

renderBag();
