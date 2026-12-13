const products = [
  { id: "ecobag", name: "에코백", price: 12000, image: "images/ecobag.png", category: "EVERYDAY BAG", description: "가벼운 발걸음에 함께하는 데일리 백" },
  { id: "mug", name: "머그컵", price: 9000, image: "images/mug.png", category: "COZY MOMENT", description: "따뜻한 하루를 담아내는 머그컵" },
  { id: "note", name: "노트", price: 6000, image: "images/note.png", category: "LITTLE THOUGHTS", description: "사소한 생각도 소중히 담는 노트" }
];

const storageKey = "baram-store-cart";
const productGrid = document.querySelector("#product-grid");
const search = document.querySelector("#search");
const cartItems = document.querySelector("#cart-items");
const storageMessage = document.querySelector("#storage-message");
const formatPrice = (price) => `${price.toLocaleString("ko-KR")}원`;

function showStorageError(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function readCart() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid cart data");
    }
    const result = {};
    for (const product of products) {
      const quantity = parsed[product.id];
      if (quantity !== undefined) {
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999) {
          throw new Error("Invalid cart quantity");
        }
        result[product.id] = quantity;
      }
    }
    return result;
  } catch (error) {
    console.error("장바구니를 불러오지 못했습니다.", error);
    showStorageError("저장된 장바구니를 불러오지 못했습니다. 브라우저 저장 공간을 확인해 주세요.");
    return {};
  }
}

let cart = readCart();

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
    storageMessage.hidden = true;
  } catch (error) {
    console.error("장바구니를 저장하지 못했습니다.", error);
    showStorageError("장바구니를 저장하지 못했습니다. 새로고침하면 변경 사항이 사라질 수 있습니다.");
  }
}

function renderProducts() {
  const query = search.value.trim().toLocaleLowerCase("ko-KR");
  const visibleProducts = products.filter((product) => product.name.toLocaleLowerCase("ko-KR").includes(query));
  document.querySelector("#product-count").textContent = String(visibleProducts.length).padStart(2, "0");
  document.querySelector("#empty-search").hidden = visibleProducts.length > 0;
  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-number">0${products.indexOf(product) + 1} / 03</span>
      </div>
      <div class="product-details">
        <p class="product-category">${product.category}</p>
        <div class="product-title-row"><h3>${product.name}</h3></div>
        <p class="product-description">${product.description}</p>
        <p class="product-price">${formatPrice(product.price)}</p>
        <button class="add-button" type="button" data-add="${product.id}">장바구니에 담기 <span aria-hidden="true">＋</span></button>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const selected = products.filter((product) => cart[product.id]);
  const totalCount = selected.reduce((sum, product) => sum + cart[product.id], 0);
  const totalPrice = selected.reduce((sum, product) => sum + product.price * cart[product.id], 0);
  document.querySelector("#cart-count").textContent = totalCount;
  document.querySelector("#cart-total").textContent = formatPrice(totalPrice);

  cartItems.innerHTML = selected.length ? selected.map((product) => `
    <div class="cart-item">
      <img src="${product.image}" alt="">
      <div class="cart-item-info">
        <strong>${product.name}</strong>
        <span>${formatPrice(product.price)}</span>
        <div class="quantity" aria-label="${product.name} 수량">
          <button type="button" data-decrease="${product.id}" aria-label="${product.name} 수량 줄이기" ${cart[product.id] === 1 ? "disabled" : ""}>−</button>
          <span>${cart[product.id]}</span>
          <button type="button" data-increase="${product.id}" aria-label="${product.name} 수량 늘리기" ${cart[product.id] === 999 ? "disabled" : ""}>＋</button>
        </div>
      </div>
      <button class="remove-button" type="button" data-remove="${product.id}" aria-label="${product.name} 삭제">×</button>
    </div>
  `).join("") : '<div class="cart-empty"><span aria-hidden="true">✳</span>아직 담긴 물건이 없어요.<br>마음에 드는 물건을 담아주세요.</div>';
}

function updateCart(id, quantity) {
  if (quantity > 999) {
    showStorageError("상품은 종류별로 최대 999개까지 담을 수 있습니다.");
    return;
  }
  if (quantity > 0) cart[id] = quantity;
  else delete cart[id];
  saveCart();
  renderCart();
}

search.addEventListener("input", renderProducts);
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) updateCart(button.dataset.add, (cart[button.dataset.add] || 0) + 1);
});
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.increase) updateCart(button.dataset.increase, cart[button.dataset.increase] + 1);
  if (button.dataset.decrease) updateCart(button.dataset.decrease, cart[button.dataset.decrease] - 1);
  if (button.dataset.remove) updateCart(button.dataset.remove, 0);
});
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) {
    cart = readCart();
    renderCart();
  }
});

renderProducts();
renderCart();
