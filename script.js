// Shopping cart and coupon system
let cart = [];
let appliedCoupon = null;

// User Authentication System
let currentUser = null;
let users = JSON.parse(localStorage.getItem('storeUsers') || '[]');

// Sample users for testing
const sampleUsers = [
    {
        id: 'user001',
        firstName: 'أحمد',
        lastName: 'محمد',
        email: 'ahmed@example.com',
        phone: '01012345678',
        password: 'password123', // In real app, this would be hashed
        governorate: 'cairo',
        joinDate: '2025-01-01T00:00:00',
        isVerified: true,
        orders: []
    }
];

// Add sample users if no users exist
if (users.length === 0) {
    users = [...sampleUsers];
    localStorage.setItem('storeUsers', JSON.stringify(users));
}

// Coupon codes
const coupons = {
    'WELCOME10': { discount: 10, type: 'percentage', minOrder: 5000 },
    'SAVE50': { discount: 50, type: 'fixed', minOrder: 2000 },
    'FREESHIP': { discount: 50, type: 'shipping', minOrder: 1000 }
};

// DOM elements
const productsContainer = document.getElementById('products-container');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
const cartItems = document.getElementById('cart-items');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTotal = document.getElementById('cart-total');
const shippingCost = document.getElementById('shipping-cost');
const discountRow = document.getElementById('discount-row');
const discountAmount = document.getElementById('discount-amount');
const checkoutBtn = document.getElementById('checkout-btn');
const clearCartBtn = document.getElementById('clear-cart-btn');
const couponInput = document.getElementById('coupon-input');
const applyCouponBtn = document.getElementById('apply-coupon-btn');
const checkoutForm = document.getElementById('checkout-form');
const checkoutSummary = document.getElementById('checkout-summary');

// Authentication DOM elements
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
const profileModal = new bootstrap.Modal(document.getElementById('profileModal'));
const userSection = document.getElementById('user-section');
const guestSection = document.getElementById('guest-section');
const userNameEl = document.getElementById('user-name');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const profileForm = document.getElementById('profile-form');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS
    AOS.init({
        duration: 1000,
        once: true
    });
    
    // Check if user is logged in
    checkAuthStatus();
    
    // Load products
    displayProducts(products);
    
    // Update cart display
    updateCartDisplay();
    
    // Event listeners
    searchInput.addEventListener('input', filterProducts);
    categoryFilter.addEventListener('change', filterProducts);
    cartBtn.addEventListener('click', () => {
        // Check if user is logged in before showing cart
        if (!currentUser && cart.length > 0) {
            showErrorMessage('يجب تسجيل الدخول أولاً للوصول إلى السلة');
            loginModal.show();
            return;
        }
        cartModal.show();
    });
    checkoutBtn.addEventListener('click', showCheckoutModal);
    clearCartBtn.addEventListener('click', clearCart);
    applyCouponBtn.addEventListener('click', applyCoupon);
    checkoutForm.addEventListener('submit', processOrder);
    
    // Authentication event listeners
    loginBtn?.addEventListener('click', () => loginModal.show());
    registerBtn?.addEventListener('click', () => registerModal.show());
    loginForm?.addEventListener('submit', handleLogin);
    registerForm?.addEventListener('submit', handleRegister);
    profileForm?.addEventListener('submit', handleProfileUpdate);
    
    // Modal switch buttons
    document.getElementById('switch-to-register')?.addEventListener('click', switchToRegister);
    document.getElementById('switch-to-login')?.addEventListener('click', switchToLogin);
    
    // User menu buttons
    document.getElementById('profile-btn')?.addEventListener('click', showProfile);
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    
    // Password toggle buttons
    document.getElementById('toggle-login-password')?.addEventListener('click', () => togglePassword('login-password', 'toggle-login-password'));
    document.getElementById('toggle-register-password')?.addEventListener('click', () => togglePassword('register-password', 'toggle-register-password'));
    document.getElementById('toggle-confirm-password')?.addEventListener('click', () => togglePassword('register-confirm-password', 'toggle-confirm-password'));
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Authentication Functions

// Check authentication status
function checkAuthStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showUserSection();
    } else {
        showGuestSection();
    }
}

// Show user section when logged in
function showUserSection() {
    userSection.classList.remove('d-none');
    guestSection.style.display = 'none';
    userNameEl.textContent = currentUser.firstName + ' ' + currentUser.lastName;
}

// Show guest section when not logged in
function showGuestSection() {
    userSection.classList.add('d-none');
    guestSection.style.display = 'block';
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    // Find user
    const user = users.find(u => u.email === email || u.phone === email);
    
    if (!user) {
        showErrorMessage('البريد الإلكتروني أو رقم الهاتف غير مسجل');
        return;
    }
    
    if (user.password !== password) {
        showErrorMessage('كلمة المرور غير صحيحة');
        return;
    }
    
    // Login successful
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    if (rememberMe) {
        localStorage.setItem('rememberUser', 'true');
    }
    
    loginModal.hide();
    showUserSection();
    showSuccessMessage(`مرحباً ${user.firstName}! تم تسجيل الدخول بنجاح. يمكنك الآن التسوق بأمان.`);
    
    // Update cart display after login
    updateCartDisplay();
    
    // Clear form
    loginForm.reset();
}

// Handle registration
function handleRegister(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('register-firstname').value.trim();
    const lastName = document.getElementById('register-lastname').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const phone = document.getElementById('register-phone').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const governorate = document.getElementById('register-governorate').value;
    const agreeTerms = document.getElementById('agree-terms').checked;
    const newsletter = document.getElementById('newsletter-subscribe').checked;
    
    // Validation
    if (!agreeTerms) {
        showErrorMessage('يجب الموافقة على الشروط والأحكام');
        return;
    }
    
    if (password !== confirmPassword) {
        showErrorMessage('كلمات المرور غير متطابقة');
        return;
    }
    
    if (password.length < 8) {
        showErrorMessage('كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل');
        return;
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.phone === phone);
    if (existingUser) {
        showErrorMessage('البريد الإلكتروني أو رقم الهاتف مسجل مسبقاً');
        return;
    }
    
    // Create new user
    const newUser = {
        id: 'user' + Date.now(),
        firstName,
        lastName,
        email,
        phone,
        password, // In real app, hash this
        governorate,
        joinDate: new Date().toISOString(),
        isVerified: false,
        newsletter,
        orders: []
    };
    
    users.push(newUser);
    localStorage.setItem('storeUsers', JSON.stringify(users));
    
    // Auto login after registration
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    registerModal.hide();
    showUserSection();
    showSuccessMessage(`مرحباً ${firstName}! تم إنشاء حسابك بنجاح. يمكنك الآن التسوق بأمان.`);
    
    // Update cart display after registration
    updateCartDisplay();
    
    // Clear form
    registerForm.reset();
}

// Handle profile update
function handleProfileUpdate(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('profile-firstname').value.trim();
    const lastName = document.getElementById('profile-lastname').value.trim();
    const phone = document.getElementById('profile-phone').value.trim();
    const governorate = document.getElementById('profile-governorate').value;
    
    // Update current user
    currentUser.firstName = firstName;
    currentUser.lastName = lastName;
    currentUser.phone = phone;
    currentUser.governorate = governorate;
    
    // Update in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('storeUsers', JSON.stringify(users));
    }
    
    // Update current user in localStorage
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Update UI
    userNameEl.textContent = firstName + ' ' + lastName;
    
    profileModal.hide();
    showSuccessMessage('تم تحديث الملف الشخصي بنجاح');
}

// Handle logout
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('rememberUser');
    
    // Clear cart when logging out for security
    cart = [];
    appliedCoupon = null;
    updateCartDisplay();
    
    showGuestSection();
    showSuccessMessage('تم تسجيل الخروج بنجاح. تم مسح السلة لأسباب أمنية.');
}

// Show profile modal
function showProfile() {
    if (!currentUser) return;
    
    // Populate form with current user data
    document.getElementById('profile-firstname').value = currentUser.firstName;
    document.getElementById('profile-lastname').value = currentUser.lastName;
    document.getElementById('profile-email').value = currentUser.email;
    document.getElementById('profile-phone').value = currentUser.phone;
    document.getElementById('profile-governorate').value = currentUser.governorate || '';
    
    profileModal.show();
}

// Switch between login and register modals
function switchToRegister() {
    loginModal.hide();
    setTimeout(() => registerModal.show(), 300);
}

function switchToLogin() {
    registerModal.hide();
    setTimeout(() => loginModal.show(), 300);
}

// Toggle password visibility
function togglePassword(inputId, buttonId) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Display products
function displayProducts(productsToShow) {
    productsContainer.innerHTML = '';
    
    if (productsToShow.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-search me-2"></i>
                    لم يتم العثور على منتجات مطابقة للبحث
                </div>
            </div>
        `;
        return;
    }
    
    productsToShow.forEach((product, index) => {
        const productCard = createProductCard(product, index);
        productsContainer.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product, index) {
    const col = document.createElement('div');
    col.className = 'col-lg-3 col-md-4 col-sm-6';
    col.setAttribute('data-aos', 'fade-up');
    col.setAttribute('data-aos-delay', (index % 4) * 100);
    
    const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    
    col.innerHTML = `
        <div class="card product-card h-100">
            <div class="position-relative overflow-hidden">
                <span class="badge bg-success category-badge">${getCategoryName(product.category)}</span>
                ${discount > 0 ? `<span class="badge bg-danger position-absolute" style="top: 10px; left: 10px;">خصم ${discount}%</span>` : ''}
                <img src="${product.image}" class="card-img-top product-image" alt="${product.name}">
            </div>
            <div class="card-body d-flex flex-column">
                <h5 class="card-title text-center mb-3">${product.name}</h5>
                <p class="card-text text-muted small flex-grow-1">${product.description}</p>
                
                <div class="features mb-3">
                    ${product.features.map(feature => `<small class="badge bg-light text-dark me-1 mb-1">${feature}</small>`).join('')}
                </div>
                
                <div class="price-section text-center mb-3">
                    <span class="product-price">${product.price.toLocaleString()} جنيه</span>
                    ${product.originalPrice > product.price ? `<small class="product-original-price ms-2">${product.originalPrice.toLocaleString()} جنيه</small>` : ''}
                </div>
                
                <div class="stock-info mb-3 text-center">
                    <small class="badge ${product.stock > 5 ? 'bg-success' : product.stock > 0 ? 'bg-warning' : 'bg-danger'}">
                        ${product.stock > 0 ? `متوفر ${product.stock} قطعة` : 'نفد المخزون'}
                    </small>
                </div>
                
                <div class="d-grid gap-2">
                    <button class="btn btn-add-to-cart text-white ${product.stock === 0 ? 'disabled' : ''}" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus me-2"></i>${product.stock === 0 ? 'نفد المخزون' : 'أضف للسلة'}
                    </button>
                    <button class="btn btn-buy-now text-white ${product.stock === 0 ? 'disabled' : ''}" onclick="buyNow(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-shopping-bag me-2"></i>${product.stock === 0 ? 'غير متوفر' : 'اشتري الآن'}
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return col;
}

// Get category name in Arabic
function getCategoryName(category) {
    const categories = {
        'iphone': 'iPhone',
        'samsung': 'Samsung',
        'android': 'Android',
        'accessories': 'إكسسوارات'
    };
    return categories[category] || category;
}

// Filter products
function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    
    let filteredProducts = products;
    
    // Filter by search term
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.features.some(feature => feature.toLowerCase().includes(searchTerm))
        );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.category === selectedCategory);
    }
    
    displayProducts(filteredProducts);
}

// Add to cart
function addToCart(productId) {
    // Check if user is logged in
    if (!currentUser) {
        showErrorMessage('يجب تسجيل الدخول أولاً للتسوق');
        loginModal.show();
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product || product.stock === 0) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity += 1;
        } else {
            showSuccessMessage(`عذراً، لا يمكن إضافة المزيد. المخزون المتاح: ${product.stock}`);
            return;
        }
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    showSuccessMessage(`تم إضافة ${product.name} إلى السلة`);
}

// Buy now
function buyNow(productId) {
    // Check if user is logged in
    if (!currentUser) {
        showErrorMessage('يجب تسجيل الدخول أولاً للتسوق');
        loginModal.show();
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product || product.stock === 0) return;
    
    addToCart(productId);
    cartModal.show();
}

// Update cart display
function updateCartDisplay() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="fas fa-shopping-cart fs-1 mb-3 opacity-50"></i>
                <h6>السلة فارغة</h6>
                <p class="small">ابدأ بإضافة بعض المنتجات الرائعة!</p>
                ${!currentUser ? `
                <div class="alert alert-warning mt-3">
                    <i class="fas fa-info-circle me-2"></i>
                    يجب تسجيل الدخول أولاً للتسوق
                    <br>
                    <button type="button" class="btn btn-warning btn-sm mt-2" onclick="loginModal.show(); cartModal.hide();">
                        <i class="fas fa-sign-in-alt me-1"></i>تسجيل الدخول
                    </button>
                </div>
                ` : ''}
            </div>
        `;
        updateCartTotals();
        return;
    }
    
    // Show login required message if not logged in and cart has items
    if (!currentUser && cart.length > 0) {
        cartItems.innerHTML = `
            <div class="alert alert-warning text-center mb-3">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>يجب تسجيل الدخول أولاً لإتمام عملية الشراء</strong>
                <br>
                <button type="button" class="btn btn-warning btn-sm mt-2" onclick="loginModal.show(); cartModal.hide();">
                    <i class="fas fa-sign-in-alt me-1"></i>تسجيل الدخول الآن
                </button>
            </div>
        `;
        
        // Clear cart items for non-logged users
        cart = [];
        updateCartTotals();
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item d-flex align-items-center mb-3 p-3 border rounded">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image me-3 rounded">
            <div class="flex-grow-1">
                <h6 class="mb-1 fw-bold">${item.name}</h6>
                <small class="text-muted d-block mb-1">${item.brand}</small>
                <div class="price-info">
                    <span class="fw-bold text-primary">${item.price.toLocaleString()} جنيه</span>
                    ${item.originalPrice > item.price ? `<small class="text-muted text-decoration-line-through ms-2">${item.originalPrice.toLocaleString()} جنيه</small>` : ''}
                </div>
            </div>
            <div class="quantity-controls d-flex align-items-center">
                <button class="btn btn-sm btn-outline-secondary rounded-circle" onclick="updateQuantity(${item.id}, -1)" style="width: 32px; height: 32px;">-</button>
                <span class="mx-3 fw-bold fs-5">${item.quantity}</span>
                <button class="btn btn-sm btn-outline-secondary rounded-circle" onclick="updateQuantity(${item.id}, 1)" style="width: 32px; height: 32px;" ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
                <button class="btn btn-sm btn-outline-danger ms-3" onclick="removeFromCart(${item.id})" title="حذف المنتج">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    updateCartTotals();
}

// Update cart totals
function updateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let shipping = subtotal >= 1000 ? 0 : 50;
    let discount = 0;
    
    // Apply coupon discount
    if (appliedCoupon) {
        const coupon = coupons[appliedCoupon];
        if (coupon.type === 'percentage') {
            discount = (subtotal * coupon.discount) / 100;
        } else if (coupon.type === 'fixed') {
            discount = coupon.discount;
        } else if (coupon.type === 'shipping') {
            shipping = Math.max(0, shipping - coupon.discount);
        }
    }
    
    const total = subtotal + shipping - discount;
    
    // Update UI
    if (cartSubtotal) cartSubtotal.textContent = `${subtotal.toLocaleString()} جنيه`;
    if (shippingCost) shippingCost.textContent = shipping === 0 ? 'مجاني' : `${shipping} جنيه`;
    if (cartTotal) cartTotal.textContent = `${total.toLocaleString()} جنيه`;
    
    // Show/hide discount row
    if (discount > 0) {
        discountRow.style.display = 'flex';
        discountAmount.textContent = `-${discount.toLocaleString()} جنيه`;
    } else {
        discountRow.style.display = 'none';
    }
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    const product = products.find(p => p.id === productId);
    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
        removeFromCart(productId);
    } else if (newQuantity <= product.stock) {
        item.quantity = newQuantity;
        updateCartDisplay();
    } else {
        showSuccessMessage(`عذراً، المخزون المتاح فقط ${product.stock} قطعة`);
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
    
    const product = products.find(p => p.id === productId);
    if (product) {
        showSuccessMessage(`تم حذف ${product.name} من السلة`);
    }
}

// Clear cart
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('هل أنت متأكد من مسح جميع المنتجات من السلة؟')) {
        cart = [];
        appliedCoupon = null;
        updateCartDisplay();
        showSuccessMessage('تم مسح السلة بالكامل');
    }
}

// Apply coupon
function applyCoupon() {
    const code = couponInput.value.trim().toUpperCase();
    const coupon = coupons[code];
    
    if (!coupon) {
        showErrorMessage('كود الخصم غير صحيح');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (subtotal < coupon.minOrder) {
        showErrorMessage(`الحد الأدنى للطلب لاستخدام هذا الكود هو ${coupon.minOrder.toLocaleString()} جنيه`);
        return;
    }
    
    if (appliedCoupon === code) {
        showErrorMessage('تم تطبيق هذا الكود مسبقاً');
        return;
    }
    
    appliedCoupon = code;
    couponInput.value = '';
    updateCartDisplay();
    showSuccessMessage(`تم تطبيق كود الخصم ${code} بنجاح!`);
}

// Show checkout modal
function showCheckoutModal() {
    // Check if user is logged in
    if (!currentUser) {
        showErrorMessage('يجب تسجيل الدخول أولاً لإتمام الطلب');
        cartModal.hide();
        loginModal.show();
        return;
    }
    
    if (cart.length === 0) {
        showErrorMessage('السلة فارغة!');
        return;
    }
    
    // Pre-fill form if user is logged in
    if (currentUser) {
        document.querySelector('[name="customerName"]').value = currentUser.firstName + ' ' + currentUser.lastName;
        document.querySelector('[name="phone"]').value = currentUser.phone;
        document.querySelector('[name="email"]').value = currentUser.email;
        document.querySelector('[name="governorate"]').value = currentUser.governorate || '';
    }
    
    // Update checkout summary
    updateCheckoutSummary();
    cartModal.hide();
    checkoutModal.show();
}

// Update checkout summary
function updateCheckoutSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let shipping = subtotal >= 1000 ? 0 : 50;
    let discount = 0;
    
    if (appliedCoupon) {
        const coupon = coupons[appliedCoupon];
        if (coupon.type === 'percentage') {
            discount = (subtotal * coupon.discount) / 100;
        } else if (coupon.type === 'fixed') {
            discount = coupon.discount;
        } else if (coupon.type === 'shipping') {
            shipping = Math.max(0, shipping - coupon.discount);
        }
    }
    
    const total = subtotal + shipping - discount;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    checkoutSummary.innerHTML = `
        <div class="d-flex justify-content-between mb-2">
            <span>عدد المنتجات:</span>
            <span>${itemCount} قطعة</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>المجموع الفرعي:</span>
            <span>${subtotal.toLocaleString()} جنيه</span>
        </div>
        <div class="d-flex justify-content-between mb-2">
            <span>الشحن:</span>
            <span>${shipping === 0 ? 'مجاني' : shipping + ' جنيه'}</span>
        </div>
        ${discount > 0 ? `
        <div class="d-flex justify-content-between mb-2 text-success">
            <span>الخصم:</span>
            <span>-${discount.toLocaleString()} جنيه</span>
        </div>
        ` : ''}
        <hr>
        <div class="d-flex justify-content-between fw-bold fs-5">
            <span>الإجمالي:</span>
            <span class="text-primary">${total.toLocaleString()} جنيه</span>
        </div>
    `;
}

// Process order
function processOrder(e) {
    e.preventDefault();
    
    const formData = new FormData(checkoutForm);
    const orderData = {
        items: cart,
        subtotal: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        shipping: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) >= 1000 ? 0 : 50,
        total: calculateTotal(),
        coupon: appliedCoupon,
        customerInfo: Object.fromEntries(formData)
    };
    
    // Simulate order processing
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>جاري المعالجة...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        try {
            // Generate order number with timestamp for uniqueness
            const orderNumber = 'ORD' + Date.now().toString();
            
            // Create new order object
            const newOrder = {
                id: orderNumber,
                customerId: currentUser ? currentUser.id : null,
                customerName: formData.get('customerName') || 'غير محدد',
                phone: formData.get('phone') || 'غير محدد',
                email: formData.get('email') || 'غير محدد',
                address: formData.get('address') || 'غير محدد',
                governorate: formData.get('governorate') || 'غير محدد',
                total: orderData.total,
                subtotal: orderData.subtotal,
                shipping: orderData.shipping,
                discount: appliedCoupon ? calculateDiscount() : 0,
                status: 'pending',
                paymentMethod: formData.get('paymentMethod') || 'cod',
                orderDate: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                lastUpdated: new Date().toISOString(),
                items: cart.map(item => ({
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image
                })),
                notes: formData.get('notes') || '',
                source: 'website',
                couponUsed: appliedCoupon || null,
                userType: currentUser ? 'registered' : 'guest'
            };
            
            // Add order to user's order history if logged in
            if (currentUser) {
                currentUser.orders.push(orderNumber);
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex] = currentUser;
                    localStorage.setItem('storeUsers', JSON.stringify(users));
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
            }
            
            // Save order with multiple backup methods
            saveOrderMultiple(newOrder);
            
            // Show success message
            checkoutModal.hide();
            showOrderSuccess(orderNumber, orderData);
            
            // Clear cart
            cart = [];
            appliedCoupon = null;
            updateCartDisplay();
            
            // Reset form
            checkoutForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            console.log(`تم إنشاء الطلب ${orderNumber} بنجاح`);
            
        } catch (error) {
            console.error('خطأ في معالجة الطلب:', error);
            showErrorMessage('حدث خطأ في معالجة الطلب. يرجى المحاولة مرة أخرى.');
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }, 2000);
}

// Save order using multiple methods for reliability
function saveOrderMultiple(newOrder) {
    try {
        // Method 1: Primary localStorage
        const existingOrders = JSON.parse(localStorage.getItem('storeOrders') || '[]');
        existingOrders.unshift(newOrder); // Add to beginning of array
        localStorage.setItem('storeOrders', JSON.stringify(existingOrders));
        
        // Method 2: Backup localStorage
        const backupOrders = JSON.parse(localStorage.getItem('storeOrdersBackup') || '[]');
        backupOrders.unshift(newOrder);
        localStorage.setItem('storeOrdersBackup', JSON.stringify(backupOrders));
        
        // Method 3: Session storage
        const sessionOrders = JSON.parse(sessionStorage.getItem('storeOrdersSession') || '[]');
        sessionOrders.unshift(newOrder);
        sessionStorage.setItem('storeOrdersSession', JSON.stringify(sessionOrders));
        
        // Method 4: Individual order storage (for critical orders)
        localStorage.setItem(`order_${newOrder.id}`, JSON.stringify(newOrder));
        
        // Method 5: Update order count
        localStorage.setItem('storeOrdersCount', existingOrders.length.toString());
        
        // Method 6: Save order metadata
        const orderMeta = {
            lastOrderId: newOrder.id,
            lastOrderTime: newOrder.orderDate,
            totalOrders: existingOrders.length
        };
        localStorage.setItem('storeOrdersMeta', JSON.stringify(orderMeta));
        
        console.log(`تم حفظ الطلب ${newOrder.id} بـ 6 طرق مختلفة`);
        
    } catch (error) {
        console.error('خطأ في حفظ الطلب:', error);
        
        // Emergency save method
        try {
            sessionStorage.setItem(`emergency_order_${newOrder.id}`, JSON.stringify(newOrder));
            const emergencyList = JSON.parse(sessionStorage.getItem('emergencyOrders') || '[]');
            emergencyList.push(newOrder.id);
            sessionStorage.setItem('emergencyOrders', JSON.stringify(emergencyList));
            
            showSuccessMessage('تم حفظ الطلب في التخزين الطارئ');
        } catch (emergencyError) {
            console.error('فشل في الحفظ الطارئ:', emergencyError);
            throw new Error('فشل في حفظ الطلب');
        }
    }
}

// Calculate discount amount
function calculateDiscount() {
    if (!appliedCoupon) return 0;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const coupon = coupons[appliedCoupon];
    
    if (coupon.type === 'percentage') {
        return (subtotal * coupon.discount) / 100;
    } else if (coupon.type === 'fixed') {
        return coupon.discount;
    }
    
    return 0;
}

// Calculate total
function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let shipping = subtotal >= 1000 ? 0 : 50;
    let discount = 0;
    
    if (appliedCoupon) {
        const coupon = coupons[appliedCoupon];
        if (coupon.type === 'percentage') {
            discount = (subtotal * coupon.discount) / 100;
        } else if (coupon.type === 'fixed') {
            discount = coupon.discount;
        } else if (coupon.type === 'shipping') {
            shipping = Math.max(0, shipping - coupon.discount);
        }
    }
    
    return subtotal + shipping - discount;
}

// Show order success
function showOrderSuccess(orderNumber, orderData) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg">
                <div class="modal-body text-center p-5">
                    <div class="mb-4">
                        <i class="fas fa-check-circle text-success" style="font-size: 4rem;"></i>
                    </div>
                    <h4 class="fw-bold mb-3">تم تأكيد طلبك بنجاح!</h4>
                    <p class="text-muted mb-4">رقم الطلب: <span class="fw-bold text-primary">${orderNumber}</span></p>
                    <div class="bg-light p-3 rounded mb-4">
                        <div class="d-flex justify-content-between mb-2">
                            <span>عدد المنتجات:</span>
                            <span>${orderData.items.reduce((sum, item) => sum + item.quantity, 0)} قطعة</span>
                        </div>
                        <div class="d-flex justify-content-between fw-bold">
                            <span>الإجمالي:</span>
                            <span class="text-primary">${orderData.total.toLocaleString()} جنيه</span>
                        </div>
                    </div>
                    <p class="small text-muted mb-4">سيتم التواصل معك خلال 24 ساعة لتأكيد الطلب وترتيب التوصيل</p>
                    <button type="button" class="btn btn-primary btn-lg px-5" data-bs-dismiss="modal">
                        <i class="fas fa-home me-2"></i>العودة للتسوق
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const successModal = new bootstrap.Modal(modal);
    successModal.show();
    
    // Remove modal after hiding
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// Show error message
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger position-fixed';
    errorDiv.style.cssText = 'top: 100px; right: 20px; z-index: 9999; max-width: 300px;';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle me-2"></i>
        ${message}
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 4000);
}

// Show success message
function showSuccessMessage(message) {
    // Remove existing success messages
    document.querySelectorAll('.success-message').forEach(msg => msg.remove());
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message position-fixed';
    successDiv.style.cssText = 'top: 100px; right: 20px; z-index: 9999; max-width: 300px;';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>
        ${message}
    `;
    
    document.body.appendChild(successDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 3000);
}

// Add some interactive animations
document.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'linear-gradient(45deg, rgba(52, 152, 219, 0.95), rgba(142, 68, 173, 0.95))';
        navbar.style.backdropFilter = 'blur(10px)';
    } else {
        navbar.style.background = 'linear-gradient(45deg, #3498db, #8e44ad)';
        navbar.style.backdropFilter = 'none';
    }
});

// Add loading animation for images
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', function() {
            this.style.opacity = '1';
        });
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease';
    });
});
