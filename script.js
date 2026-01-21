const navBtn = document.getElementById("nav-btn");
const navBar = document.getElementById("navbar");
const navClose = document.getElementById("nav-close");

// Show/Hide Nav
navBtn.addEventListener("click", () => {
    navBar.classList.add("showNav");
});

navClose.addEventListener("click", () => {
    navBar.classList.remove("showNav");
});

// --- PRODUCTS DATA ---
const products = [
    { id: 1, title: "شاي عدني (ملكي)", price: 1500, img: "./images/tea2.jpg" },
    { id: 2, title: "قشر قهوة يمني", price: 1200, img: "./images/tea3.jpg" },
    { id: 3, title: "شاي أحمر خرز", price: 1000, img: "./images/tea1.jpg" },
    { id: 4, title: "شاي كبوس", price: 800, img: "./images/tea7.jfif" },
    { id: 5, title: "شاي ناعم", price: 800, img: "./images/tea5.jfif" },
    { id: 6, title: "شاي بالحبق", price: 1300, img: "./images/tea6.jfif" },
    { id: 7, title: "شاي أخضر", price: 1800, img: "./images/tea7.jfif" },
    { id: 8, title: "شاي أسود", price: 1200, img: "./images/tea6.jfif" },
    { id: 9, title: "شاي بالأعشاب", price: 2000, img: "./images/tea5.jfif" }
];

// --- SELECTORS ---
// --- SELECTORS ---
const productsDOM = document.querySelector(".products-inventory");
const cartBtn = document.getElementById("cart-btn");
const cartItems = document.querySelector(".cart-items");
let cartOverlay, cartContent, cartTotal, closeCartBtn;

// --- STATE ---
let cart = [];

// --- FUNCTIONS ---

// Display Products
function displayProducts() {
    if (!productsDOM) return;

    const limit = productsDOM.dataset.limit ? parseInt(productsDOM.dataset.limit) : products.length;
    const productsToShow = products.slice(0, limit);

    let result = "";
    productsToShow.forEach((product) => {
        result += `
        <!-- single product -->
        <article class="product">
            <div class="img-container">
                <img src="${product.img}" alt="${product.title}" class="product-img">
                <button class="bag-btn" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i>
                    إضافة للسلة
                </button>
            </div>
            <h3 class="product-title">${product.title}</h3>
            <h3 class="product-price">${product.price} ر.ي</h3>
        </article>
        <!-- end single product -->
        `;
    });
    productsDOM.innerHTML = result;
    setupButtons();
}

// Setup Add to Cart Buttons
function setupButtons() {
    const buttons = [...document.querySelectorAll(".bag-btn")];
    buttons.forEach((button) => {
        const id = button.dataset.id;
        button.addEventListener("click", (event) => {
            // Get product from products
            const cartItem = { ...getProduct(id), amount: 1 };
            // Add to cart
            addToCart(cartItem);
            // Update cart count
            setCartValues(cart);
            // Open Cart
            showCart();
        });
    });
}

function getProduct(id) {
    return products.find((product) => product.id == id);
}

function addToCart(item) {
    const existingItem = cart.find(i => i.id == item.id);
    if (existingItem) {
        existingItem.amount++;
    } else {
        cart = [...cart, item];
    }
    localStorage.setItem("cart", JSON.stringify(cart));
}

function setCartValues(cart) {
    let itemsTotal = 0;
    cart.map((item) => {
        itemsTotal += item.amount;
    });
    if (cartItems) {
        cartItems.innerText = itemsTotal;
    }
}

// Inject Cart HTML
function setupCartHTML() {
    const cartHTML = `
    <div class="cart-overlay-modal">
        <div class="cart-modal">
            <span class="close-cart"><i class="fas fa-times"></i></span>
            <h2>سلة المشتريات</h2>
            <div class="cart-content">
                <!-- Cart Items will be injected here -->
            </div>
            <div class="cart-footer">
                <h3>الإجمالي: <span class="cart-total">0</span> ر.ي</h3>
                
                <div class="payment-methods">
                    <h4>طريقة الدفع:</h4>
                     <label class="payment-option"><input type="radio" name="payment" value="الدفع عند الاستلام" checked> الدفع عند الاستلام</label>
                    <label class="payment-option"><input type="radio" name="payment" value="إم فلوس (الكريمي)"> إم فلوس (الكريمي)</label>
                    <label class="payment-option"><input type="radio" name="payment" value="محفظة جوالي"> محفظة جوالي</label>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="clear-cart">إفراغ السلة</button>
                    <button class="checkout-btn main-btn">إتمام الطلب (واتساب)</button>
                </div>
            </div>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML("beforeend", cartHTML);

    // Selectors after injection
    cartOverlay = document.querySelector(".cart-overlay-modal");
    cartContent = document.querySelector(".cart-content");
    cartTotal = document.querySelector(".cart-total");
    closeCartBtn = document.querySelector(".close-cart");
    const checkoutBtn = document.querySelector(".checkout-btn");
    const clearCartBtn = document.querySelector(".clear-cart");

    // Event Listeners
    closeCartBtn.addEventListener("click", hideCart);
    checkoutBtn.addEventListener("click", checkout);
    clearCartBtn.addEventListener("click", clearCart);

    cartContent.addEventListener("click", event => {
        if (event.target.classList.contains("remove-item")) {
            let removeItem = event.target;
            let id = removeItem.dataset.id;
            cartContent.removeChild(removeItem.parentElement.parentElement);
            removeItemFn(id);
        } else if (event.target.classList.contains("fa-chevron-up")) {
            let addAmount = event.target;
            let id = addAmount.dataset.id;
            let tempItem = cart.find(item => item.id == id);
            tempItem.amount++;
            localStorage.setItem("cart", JSON.stringify(cart));
            setCartValues(cart);
            populateCart(cart); // re-render to update total
            // Optimization: could just update DOM text
        } else if (event.target.classList.contains("fa-chevron-down")) {
            let lowerAmount = event.target;
            let id = lowerAmount.dataset.id;
            let tempItem = cart.find(item => item.id == id);
            tempItem.amount--;
            if (tempItem.amount > 0) {
                localStorage.setItem("cart", JSON.stringify(cart));
                setCartValues(cart);
                populateCart(cart);
            } else {
                cartContent.removeChild(lowerAmount.parentElement.parentElement.parentElement);
                removeItemFn(id);
            }
        }
    });
}

function removeItemFn(id) {
    cart = cart.filter(item => item.id != id);
    setCartValues(cart);
    localStorage.setItem("cart", JSON.stringify(cart));
    populateCart(cart);
    if (cart.length === 0) hideCart();
}

function clearCart() {
    cart = [];
    setCartValues(cart);
    localStorage.removeItem("cart");
    populateCart(cart);
    hideCart();
}

function showCart() {
    cartOverlay.classList.add("show");
    populateCart(cart);
}

function hideCart() {
    cartOverlay.classList.remove("show");
}

function populateCart(cart) {
    if (!cartContent) return;

    let result = "";
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.amount;
        result += `
        <!-- cart item -->
        <div class="cart-item">
            <img src="${item.img}" alt="${item.title}">
            <div>
                <h4>${item.title}</h4>
                <h5>${item.price} ر.ي</h5>
                <span class="remove-item" data-id="${item.id}">حذف</span>
            </div>
            <div class="item-amount">
                <i class="fas fa-chevron-up" data-id="${item.id}"></i>
                <p class="item-amount-value">${item.amount}</p>
                <i class="fas fa-chevron-down" data-id="${item.id}"></i>
            </div>
        </div>
        <!-- end cart item -->
        `;
    });

    cartContent.innerHTML = result;
    cartTotal.innerText = total;
}

// Checkout via WhatsApp
function checkout() {
    if (cart.length === 0) {
        alert("سلة المشتريات فارغة!");
        return;
    }

    // Get Payment Method
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    let message = "مرحباً، أود طلب المنتجات التالية من شاي صنعاء:\n\n";
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.amount;
        message += `- ${item.title} (العدد: ${item.amount}) - ${itemTotal} ر.ي\n`;
        total += itemTotal;
    });

    message += `\nالإجمالي: ${total} ر.ي\n`;
    message += `طريقة الدفع: ${paymentMethod}\n\n`;
    message += `يرجى تأكيد الطلب وتزويدي بتفاصيل التحويل (إذا كان إلكترونياً).`;

    const phoneNumber = "967770000000"; // Replace with real number
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");

    // Optional: Clear cart after successful checkout intent
    // clearCart(); 
}


// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    setupCartHTML();

    // Load cart from storage
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartValues(cart);

    displayProducts();

    if (cartBtn) {
        cartBtn.addEventListener("click", () => {
            showCart();
        });
    }
});