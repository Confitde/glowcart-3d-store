// Initialize AOS (Animate on Scroll)
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100
    });
  }

  // Initialize Vanilla Tilt JS
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
      max: 15,
      speed: 400,
      glare: true,
      "max-glare": 0.2
    });
  }

  updateCartCount();
  renderCart();
});

// Cart State Management
function getCart() {
  const cart = localStorage.getItem('glowCart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('glowCart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const countElements = document.querySelectorAll('.cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  countElements.forEach(el => {
    el.textContent = totalItems;
  });
}

function addToCart(id, title, price, image) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id, title, price, image, quantity: 1 });
  }
  
  saveCart(cart);
  
  // Optional: show a quick toast or notification here
  const btn = event.target;
  const originalText = btn.textContent;
  btn.textContent = 'Added! ✓';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 1500);
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
  renderCart();
}

function updateQuantity(id, delta) {
  const cart = getCart();
  const item = cart.find(item => item.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart(cart);
      renderCart();
    }
  }
}

// Render Cart items on Cart Page
function renderCart() {
  const cartItemContainer = document.getElementById('cartItemsList');
  if (!cartItemContainer) return;

  const cart = getCart();
  
  if (cart.length === 0) {
    cartItemContainer.innerHTML = '<div class="empty-cart-msg">Your cart is beautifully empty. <br><br><a href="products.html" class="btn">Shop Now</a></div>';
    document.getElementById('cartSummaryTotal').textContent = '$0.00';
    return;
  }

  cartItemContainer.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const div = document.createElement('div');
    div.className = 'cart-item glass-panel';
    div.innerHTML = `
      <img src="${item.image}" alt="${item.title}" class="cart-item-img">
      <div class="cart-item-details">
        <div class="cart-item-title">${item.title}</div>
        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
      </div>
      <div class="cart-item-actions">
        <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
      <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
    `;
    cartItemContainer.appendChild(div);
  });

  const summaryTotal = document.getElementById('cartSummaryTotal');
  if (summaryTotal) {
    summaryTotal.textContent = '$' + total.toFixed(2);
  }
}

// Handle Checkout
function handleCheckout(e) {
  e.preventDefault();
  
  const cart = getCart();
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  document.getElementById('checkoutFormContainer').style.display = 'none';
  document.getElementById('successMessage').style.display = 'block';
  
  // Clear cart
  localStorage.removeItem('glowCart');
  updateCartCount();
}
