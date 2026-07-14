"use strict";

const menu = [
  { id: "latte", category: "Hot beverages", name: "Cafe Latte", description: "Double espresso, steamed milk, gentle foam.", price: 220 },
  { id: "cappuccino", category: "Hot beverages", name: "Hazelnut Cappuccino", description: "Espresso, hazelnut and a cloud of milk foam.", price: 230 },
  { id: "rose-coffee", category: "Hot beverages", name: "Rose Coffee", description: "A fragrant house coffee with rose warmth.", price: 240 },
  { id: "thai-cold", category: "Cold beverages", name: "Thai Cold Coffee", description: "Creamy, cool, and softly spiced.", price: 270 },
  { id: "brownie-cold", category: "Cold beverages", name: "Brownie Cold Coffee", description: "Cold coffee finished with a brownie crumble.", price: 290 },
  { id: "cold-brew", category: "Cold beverages", name: "Signature House Cold Brew", description: "Slow-steeped, chocolatey, and clean.", price: 260 },
  { id: "carbonara", category: "Food", name: "Spaghetti Carbonara Pasta", description: "Silky cream sauce, parmesan and herbs.", price: 390 },
  { id: "pizza", category: "Food", name: "10-inch Garden Veg Pizza", description: "House tomato sauce, mozzarella and market vegetables.", price: 440, options: ["Classic cheese", "Extra mozzarella + Rs. 60", "Jalapenos + Rs. 35", "Olives + Rs. 45"] },
  { id: "garlic-bread", category: "Food", name: "Mushroom Pesto Garlic Bread", description: "Pesto-sauted mushrooms on crisp garlic bread.", price: 310 },
  { id: "samosadilla", category: "Food", name: "Samosadilla", description: "A crisp, spiced Indian-Mexican cafe favorite.", price: 280 },
  { id: "bowl", category: "Food", name: "Mexican Burrito Bowl", description: "Rice, beans, corn, salsa, avocado and crunch.", price: 370 },
  { id: "cheesecake", category: "Desserts", name: "New York Cheesecake", description: "Creamy baked cheesecake with a biscuit base.", price: 260 },
  { id: "brownie", category: "Desserts", name: "Fudge Brownie", description: "Deep cocoa, crisp top, soft center.", price: 210 }
];

const state = { category: "All", cart: [], activeItem: null };
const categoryTabs = document.querySelector("#category-tabs");
const menuGrid = document.querySelector("#menu-grid");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const checkout = document.querySelector("#checkout");
const itemDialog = document.querySelector("#item-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector("#dialog-description");
const itemOptions = document.querySelector("#item-options");
const itemNote = document.querySelector("#item-note");
const toast = document.querySelector("#toast");

function formatPrice(value) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

function renderTabs() {
  const categories = ["All", ...new Set(menu.map((item) => item.category))];
  categoryTabs.replaceChildren(...categories.map((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.role = "tab";
    button.textContent = category;
    button.setAttribute("aria-selected", String(category === state.category));
    button.addEventListener("click", () => {
      state.category = category;
      renderTabs();
      renderMenu();
    });
    return button;
  }));
}

function renderMenu() {
  const visibleItems = state.category === "All" ? menu : menu.filter((item) => item.category === state.category);
  menuGrid.replaceChildren(...visibleItems.map((item) => {
    const article = document.createElement("article");
    article.className = "menu-item";
    const meta = document.createElement("div");
    meta.className = "item-meta";
    const category = document.createElement("small");
    category.textContent = item.category;
    const veg = document.createElement("span");
    veg.className = "veg-mark";
    veg.setAttribute("aria-label", "Vegetarian");
    meta.append(category, veg);
    const title = document.createElement("h3");
    title.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = item.description;
    const footer = document.createElement("div");
    footer.className = "item-footer";
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(item.price);
    const add = document.createElement("button");
    add.className = "add-item";
    add.type = "button";
    add.setAttribute("aria-label", `Add ${item.name} to your order`);
    add.textContent = "+";
    add.addEventListener("click", () => openItem(item));
    footer.append(price, add);
    article.append(meta, title, description, footer);
    return article;
  }));
}

function openItem(item) {
  state.activeItem = item;
  dialogTitle.textContent = item.name;
  dialogDescription.textContent = `${item.description} ${formatPrice(item.price)}`;
  itemNote.value = "";
  itemOptions.replaceChildren();
  if (item.options) {
    const list = document.createElement("div");
    list.className = "option-list";
    item.options.forEach((option, index) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "option";
      input.value = option;
      input.checked = index === 0;
      label.append(input, document.createTextNode(option));
      list.append(label);
    });
    itemOptions.append(list);
  }
  itemDialog.showModal();
}

function addActiveItem() {
  const item = state.activeItem;
  if (!item) return;
  const selectedOptions = [...itemOptions.querySelectorAll("input:checked")].map((input) => input.value);
  const optionCost = selectedOptions.reduce((total, option) => total + (option.includes("60") ? 60 : option.includes("35") ? 35 : option.includes("45") ? 45 : 0), 0);
  const note = itemNote.value.trim().slice(0, 120);
  const signature = `${item.id}|${selectedOptions.join(",")}|${note}`;
  const existing = state.cart.find((line) => line.signature === signature);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...item, quantity: 1, note, selectedOptions, unitPrice: item.price + optionCost, signature });
  }
  itemDialog.close();
  renderCart();
  showToast(`${item.name} added to your order.`);
}

function renderCart() {
  const count = state.cart.reduce((total, line) => total + line.quantity, 0);
  const total = state.cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  cartCount.textContent = String(count);
  cartTotal.textContent = formatPrice(total);
  checkout.disabled = count === 0;
  if (count === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your table is waiting. Add something lovely from the menu.";
    cartItems.replaceChildren(empty);
    return;
  }
  cartItems.replaceChildren(...state.cart.map((line) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    const detail = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = line.name;
    const note = document.createElement("small");
    note.textContent = [line.selectedOptions.join(", "), line.note].filter(Boolean).join(" | ");
    detail.append(title);
    if (note.textContent) detail.append(note);
    const controls = document.createElement("div");
    controls.className = "quantity";
    const minus = quantityButton("-", `Remove one ${line.name}`, () => changeQuantity(line.signature, -1));
    const quantity = document.createElement("span");
    quantity.textContent = String(line.quantity);
    const plus = quantityButton("+", `Add one ${line.name}`, () => changeQuantity(line.signature, 1));
    controls.append(minus, quantity, plus);
    row.append(detail, controls);
    return row;
  }));
}

function quantityButton(label, accessibleName, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.addEventListener("click", action);
  return button;
}

function changeQuantity(signature, change) {
  const line = state.cart.find((item) => item.signature === signature);
  if (!line) return;
  line.quantity += change;
  state.cart = state.cart.filter((item) => item.quantity > 0);
  renderCart();
}

let toastTimer;
function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

document.querySelector("#confirm-item").addEventListener("click", addActiveItem);
document.querySelector("#clear-cart").addEventListener("click", () => {
  state.cart = [];
  renderCart();
});
checkout.addEventListener("click", () => {
  const fulfilment = document.querySelector("input[name='fulfilment']:checked").value;
  showToast(`${fulfilment} order ready for secure checkout integration.`);
});
document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#form-status");
  if (!form.checkValidity()) {
    status.textContent = "Please complete each field with a valid email address.";
    form.reportValidity();
    return;
  }
  status.textContent = "Thanks. Your enquiry is ready to be sent to the cafe team.";
  form.reset();
});
document.querySelector("#year").textContent = String(new Date().getFullYear());

const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .16 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

renderTabs();
renderMenu();
renderCart();
