// Orders Management JavaScript

// Sample orders data (in real application, this would come from a backend)
let sampleOrders = [
];

// Load orders from localStorage and combine with sample data
function loadOrdersFromStorage() {
    try {
        // Try to load from primary storage
        const storedOrders = JSON.parse(localStorage.getItem('storeOrders') || '[]');
        
        // Try to load from backup storage
        const backupOrders = JSON.parse(localStorage.getItem('storeOrdersBackup') || '[]');
        
        // Merge orders and remove duplicates
        const allOrders = [...storedOrders, ...backupOrders];
        const uniqueOrders = allOrders.filter((order, index, self) => 
            index === self.findIndex(o => o.id === order.id)
        );
        
        console.log(`تم تحميل ${uniqueOrders.length} طلب من التخزين المحلي`);
        
        // Combine with sample orders (sample orders for demo purposes)
        return [...uniqueOrders, ...sampleOrders];
    } catch (error) {
        console.error('خطأ في تحميل الطلبات من التخزين المحلي:', error);
        showError('حدث خطأ في تحميل البيانات المحفوظة');
        return [...sampleOrders];
    }
}

// Save orders to localStorage with backup
function saveOrdersToStorage() {
    try {
        // Only save the real orders (not sample orders)
        const realOrders = orders.filter(order => !order.id.startsWith('ORD0012'));
        
        // Save to primary storage
        localStorage.setItem('storeOrders', JSON.stringify(realOrders));
        
        // Create backup with timestamp
        const backupData = {
            timestamp: new Date().toISOString(),
            orders: realOrders
        };
        localStorage.setItem('storeOrdersBackup', JSON.stringify(realOrders));
        localStorage.setItem('storeOrdersLastBackup', JSON.stringify(backupData));
        
        // Save individual order count for validation
        localStorage.setItem('storeOrdersCount', realOrders.length.toString());
        
        console.log(`تم حفظ ${realOrders.length} طلب في التخزين المحلي`);
        
        // Optional: Save to sessionStorage as additional backup
        sessionStorage.setItem('storeOrdersSession', JSON.stringify(realOrders));
        
    } catch (error) {
        console.error('خطأ في حفظ الطلبات:', error);
        showError('حدث خطأ في حفظ البيانات');
        
        // Try alternative storage method
        try {
            const realOrders = orders.filter(order => !order.id.startsWith('ORD0012'));
            sessionStorage.setItem('storeOrdersEmergency', JSON.stringify(realOrders));
            showSuccess('تم حفظ البيانات في التخزين الطارئ');
        } catch (emergencyError) {
            console.error('فشل الحفظ الطارئ:', emergencyError);
        }
    }
}

// Auto-save function that runs periodically
function autoSaveOrders() {
    try {
        saveOrdersToStorage();
        console.log('تم الحفظ التلقائي للطلبات');
    } catch (error) {
        console.error('خطأ في الحفظ التلقائي:', error);
    }
}

// Validate stored orders integrity
function validateStoredOrders() {
    try {
        const storedOrders = JSON.parse(localStorage.getItem('storeOrders') || '[]');
        const storedCount = parseInt(localStorage.getItem('storeOrdersCount') || '0');
        
        if (storedOrders.length !== storedCount) {
            console.warn('تم اكتشاف عدم تطابق في عدد الطلبات المحفوظة');
            
            // Try to recover from backup
            const backupOrders = JSON.parse(localStorage.getItem('storeOrdersBackup') || '[]');
            if (backupOrders.length > 0) {
                localStorage.setItem('storeOrders', JSON.stringify(backupOrders));
                localStorage.setItem('storeOrdersCount', backupOrders.length.toString());
                showSuccess('تم استرداد البيانات من النسخة الاحتياطية');
                return backupOrders;
            }
        }
        
        return storedOrders;
    } catch (error) {
        console.error('خطأ في التحقق من صحة البيانات:', error);
        return [];
    }
}

let orders = loadOrdersFromStorage();

// Validate orders on startup
const validatedOrders = validateStoredOrders();
if (validatedOrders.length > 0) {
    orders = [...validatedOrders, ...sampleOrders];
}

// Set up auto-save interval (every 30 seconds)
setInterval(autoSaveOrders, 30000);

// Save orders when page is about to unload
window.addEventListener('beforeunload', function(e) {
    try {
        saveOrdersToStorage();
        console.log('تم حفظ البيانات قبل مغادرة الصفحة');
    } catch (error) {
        console.error('خطأ في حفظ البيانات عند المغادرة:', error);
    }
});

// Handle page visibility change (when tab becomes hidden/visible)
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
        // Save when tab becomes hidden
        try {
            saveOrdersToStorage();
            console.log('تم حفظ البيانات عند إخفاء التبويب');
        } catch (error) {
            console.error('خطأ في حفظ البيانات:', error);
        }
    }
});

// Login credentials
const credentials = {
    username: 'admin',
    password: '123456'
};

// Current user session
let isLoggedIn = false;
let currentPage = 1;
const ordersPerPage = 10;
let filteredOrders = [...orders];

// DOM elements
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const togglePasswordBtn = document.getElementById('toggle-password');
const passwordInput = document.getElementById('password');

// Stats elements
const totalOrdersEl = document.getElementById('total-orders');
const totalSalesEl = document.getElementById('total-sales');
const pendingOrdersEl = document.getElementById('pending-orders');
const todayOrdersEl = document.getElementById('today-orders');

// Filter elements
const searchOrderInput = document.getElementById('search-order');
const filterStatusSelect = document.getElementById('filter-status');
const dateFromInput = document.getElementById('date-from');
const dateToInput = document.getElementById('date-to');
const refreshBtn = document.getElementById('refresh-btn');

// Table elements
const ordersTableBody = document.getElementById('orders-tbody');
const paginationEl = document.getElementById('pagination');

// Modal elements
const orderDetailsModal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
const statusModal = new bootstrap.Modal(document.getElementById('statusModal'));
const orderDetailsContent = document.getElementById('order-details-content');
const statusForm = document.getElementById('status-form');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    try {
        // Check login status
        checkLoginStatus();
        
        // Initialize event listeners
        initializeEventListeners();
        
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        dateFromInput.value = today;
        dateToInput.value = today;
        
        // Validate and reload orders from storage
        console.log('تحميل البيانات المحفوظة...');
        const reloadedOrders = loadOrdersFromStorage();
        if (reloadedOrders.length > orders.length) {
            orders = reloadedOrders;
            console.log('تم تحديث البيانات من التخزين المحلي');
        }
        
        // Auto-save setup message
        console.log('تم تفعيل الحفظ التلقائي كل 30 ثانية');
        
        // Check for any recovered orders from session storage
        checkSessionRecovery();
        
    } catch (error) {
        console.error('خطأ في تهيئة التطبيق:', error);
        showError('حدث خطأ في تحميل التطبيق');
    }
});

// Check for session recovery
function checkSessionRecovery() {
    try {
        const sessionOrders = JSON.parse(sessionStorage.getItem('storeOrdersSession') || '[]');
        const emergencyOrders = JSON.parse(sessionStorage.getItem('storeOrdersEmergency') || '[]');
        
        const currentRealOrders = orders.filter(order => !order.id.startsWith('ORD0012'));
        
        // Check if session has more recent data
        if (sessionOrders.length > currentRealOrders.length) {
            if (confirm('تم العثور على بيانات محفوظة في الجلسة. هل تريد استردادها؟')) {
                orders = [...sessionOrders, ...sampleOrders];
                saveOrdersToStorage();
                showSuccess(`تم استرداد ${sessionOrders.length} طلب من بيانات الجلسة`);
                if (isLoggedIn) {
                    loadOrders();
                    updateStats();
                }
            }
        }
        
        // Check emergency storage
        if (emergencyOrders.length > currentRealOrders.length) {
            if (confirm('تم العثور على بيانات في التخزين الطارئ. هل تريد استردادها؟')) {
                orders = [...emergencyOrders, ...sampleOrders];
                saveOrdersToStorage();
                showSuccess(`تم استرداد ${emergencyOrders.length} طلب من التخزين الطارئ`);
                if (isLoggedIn) {
                    loadOrders();
                    updateStats();
                }
            }
        }
    } catch (error) {
        console.error('خطأ في فحص استرداد الجلسة:', error);
    }
}

// Check if user is logged in
function checkLoginStatus() {
    const savedLogin = localStorage.getItem('ordersAdminLogin');
    if (savedLogin === 'true') {
        isLoggedIn = true;
        showDashboard();
        loadOrders();
        updateStats();
    } else {
        showLogin();
    }
}

// Show login section
function showLogin() {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
    logoutBtn.style.display = 'none';
}

// Show dashboard section
function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    logoutBtn.style.display = 'inline-block';
}

// Initialize event listeners
function initializeEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Logout button
    logoutBtn.addEventListener('click', handleLogout);
    
    // Toggle password visibility
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
    
    // Filter events
    searchOrderInput.addEventListener('input', filterOrders);
    filterStatusSelect.addEventListener('change', filterOrders);
    dateFromInput.addEventListener('change', filterOrders);
    dateToInput.addEventListener('change', filterOrders);
    refreshBtn.addEventListener('click', refreshOrders);
    
    // Backup and recovery events
    document.getElementById('backup-btn')?.addEventListener('click', createBackup);
    document.getElementById('recovery-btn')?.addEventListener('click', showRecoveryOptions);
    
    // Status form
    statusForm.addEventListener('submit', handleStatusChange);
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === credentials.username && password === credentials.password) {
        isLoggedIn = true;
        localStorage.setItem('ordersAdminLogin', 'true');
        showSuccess('تم تسجيل الدخول بنجاح!');
        showDashboard();
        loadOrders();
        updateStats();
    } else {
        showError('بيانات الدخول غير صحيحة!');
    }
}

// Handle logout
function handleLogout() {
    isLoggedIn = false;
    localStorage.removeItem('ordersAdminLogin');
    showLogin();
    loginForm.reset();
    showSuccess('تم تسجيل الخروج بنجاح!');
}

// Toggle password visibility
function togglePasswordVisibility() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    const icon = togglePasswordBtn.querySelector('i');
    icon.classList.toggle('fa-eye');
    icon.classList.toggle('fa-eye-slash');
}

// Update statistics
function updateStats() {
    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(order => 
        order.orderDate.split('T')[0] === today
    ).length;
    
    totalOrdersEl.textContent = totalOrders;
    totalSalesEl.textContent = totalSales.toLocaleString() + ' جنيه';
    pendingOrdersEl.textContent = pendingOrders;
    todayOrdersEl.textContent = todayOrders;
}

// Filter orders
function filterOrders() {
    const searchTerm = searchOrderInput.value.toLowerCase();
    const statusFilter = filterStatusSelect.value;
    const dateFrom = dateFromInput.value;
    const dateTo = dateToInput.value;
    
    filteredOrders = orders.filter(order => {
        // Search filter
        const matchesSearch = !searchTerm || 
            order.id.toLowerCase().includes(searchTerm) ||
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.phone.includes(searchTerm);
        
        // Status filter
        const matchesStatus = !statusFilter || order.status === statusFilter;
        
        // Date filter
        const orderDate = order.orderDate.split('T')[0];
        const matchesDateFrom = !dateFrom || orderDate >= dateFrom;
        const matchesDateTo = !dateTo || orderDate <= dateTo;
        
        return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    });
    
    currentPage = 1;
    loadOrders();
}

// Refresh orders
function refreshOrders() {
    // Reload orders from localStorage
    orders = loadOrdersFromStorage();
    filteredOrders = [...orders];
    
    showSuccess('تم تحديث البيانات بنجاح!');
    loadOrders();
    updateStats();
}

// Load and display orders
function loadOrders() {
    const startIndex = (currentPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    const ordersToShow = filteredOrders.slice(startIndex, endIndex);
    
    ordersTableBody.innerHTML = '';
    
    if (ordersToShow.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted py-4">
                    <i class="fas fa-inbox fs-1 mb-3 d-block opacity-50"></i>
                    لا توجد طلبات مطابقة للفلتر المحدد
                </td>
            </tr>
        `;
        return;
    }
    
    ordersToShow.forEach(order => {
        const row = createOrderRow(order);
        ordersTableBody.appendChild(row);
    });
    
    updatePagination();
}

// Create order row
function createOrderRow(order) {
    const tr = document.createElement('tr');
    
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG') + ' ' + date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    };
    
    const getStatusBadge = (status) => {
        const statusMap = {
            'pending': { text: 'معلق', class: 'status-pending' },
            'confirmed': { text: 'مؤكد', class: 'status-confirmed' },
            'shipping': { text: 'قيد الشحن', class: 'status-shipping' },
            'delivered': { text: 'تم التوصيل', class: 'status-delivered' },
            'cancelled': { text: 'ملغي', class: 'status-cancelled' }
        };
        
        const statusInfo = statusMap[status] || { text: status, class: 'status-pending' };
        return `<span class="status-badge ${statusInfo.class}">${statusInfo.text}</span>`;
    };
    
    const getPaymentMethodText = (method) => {
        const methods = {
            'cod': 'الدفع عند الاستلام',
            'card': 'بطاقة ائتمان',
            'vodafone': 'فودافون كاش'
        };
        return methods[method] || method;
    };
    
    tr.innerHTML = `
        <td>${order.id}</td>
        <td>${order.customerName}</td>
        <td>${order.phone}</td>
        <td>${order.total.toLocaleString()} جنيه</td>
        <td>${getStatusBadge(order.status)}</td>
        <td>${formatDate(order.orderDate)}</td>
        <td>${getPaymentMethodText(order.paymentMethod)}</td>
        <td>
            <button class="btn btn-view btn-sm btn-action" onclick="viewOrder('${order.id}')" title="عرض التفاصيل">
                <i class="fas fa-eye"></i>
            </button>
            <button class="btn btn-edit btn-sm btn-action" onclick="editOrderStatus('${order.id}')" title="تغيير الحالة">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-delete btn-sm btn-action" onclick="deleteOrder('${order.id}')" title="حذف الطلب">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    
    return tr;
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
    paginationEl.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage - 1})">السابق</a>`;
    paginationEl.appendChild(prevLi);
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = `page-item ${i === currentPage ? 'active' : ''}`;
        li.innerHTML = `<a class="page-link" href="#" onclick="changePage(${i})">${i}</a>`;
        paginationEl.appendChild(li);
    }
    
    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="changePage(${currentPage + 1})">التالي</a>`;
    paginationEl.appendChild(nextLi);
}

// Change page
function changePage(page) {
    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    loadOrders();
}

// View order details
function viewOrder(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG') + ' في ' + date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    };
    
    const getStatusText = (status) => {
        const statusMap = {
            'pending': 'معلق',
            'confirmed': 'مؤكد',
            'shipping': 'قيد الشحن',
            'delivered': 'تم التوصيل',
            'cancelled': 'ملغي'
        };
        return statusMap[status] || status;
    };
    
    const getPaymentMethodText = (method) => {
        const methods = {
            'cod': 'الدفع عند الاستلام',
            'card': 'بطاقة ائتمان',
            'vodafone': 'فودافون كاش'
        };
        return methods[method] || method;
    };
    
    orderDetailsContent.innerHTML = `
        <div class="order-info-card">
            <div class="row">
                <div class="col-md-6">
                    <h6 class="fw-bold text-primary">معلومات الطلب</h6>
                    <p><strong>رقم الطلب:</strong> ${order.id}</p>
                    <p><strong>تاريخ الطلب:</strong> ${formatDate(order.orderDate)}</p>
                    <p><strong>الحالة:</strong> ${getStatusText(order.status)}</p>
                    <p><strong>طريقة الدفع:</strong> ${getPaymentMethodText(order.paymentMethod)}</p>
                </div>
                <div class="col-md-6">
                    <h6 class="fw-bold text-primary">معلومات العميل</h6>
                    <p><strong>الاسم:</strong> ${order.customerName}</p>
                    <p><strong>الهاتف:</strong> ${order.phone}</p>
                    <p><strong>البريد:</strong> ${order.email}</p>
                    <p><strong>المحافظة:</strong> ${order.governorate}</p>
                </div>
            </div>
            <div class="row mt-3">
                <div class="col-12">
                    <h6 class="fw-bold text-primary">عنوان التوصيل</h6>
                    <p>${order.address}</p>
                    ${order.notes ? `<h6 class="fw-bold text-primary mt-3">ملاحظات</h6><p>${order.notes}</p>` : ''}
                </div>
            </div>
        </div>
        
        <h6 class="fw-bold text-primary mb-3">تفاصيل المنتجات</h6>
        ${order.items.map(item => `
            <div class="order-item">
                <div class="row align-items-center">
                    <div class="col-md-2">
                        <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-6">
                        <h6 class="mb-1">${item.name}</h6>
                        <small class="text-muted">الكمية: ${item.quantity}</small>
                    </div>
                    <div class="col-md-4 text-end">
                        <h6 class="text-primary mb-0">${item.price.toLocaleString()} جنيه</h6>
                        <small class="text-muted">الإجمالي: ${(item.price * item.quantity).toLocaleString()} جنيه</small>
                    </div>
                </div>
            </div>
        `).join('')}
        
        <div class="order-info-card mt-3">
            <div class="row">
                <div class="col-md-8"></div>
                <div class="col-md-4">
                    <div class="d-flex justify-content-between mb-2">
                        <span>المجموع الفرعي:</span>
                        <span>${order.subtotal.toLocaleString()} جنيه</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span>الشحن:</span>
                        <span>${order.shipping === 0 ? 'مجاني' : order.shipping + ' جنيه'}</span>
                    </div>
                    ${order.discount > 0 ? `
                    <div class="d-flex justify-content-between mb-2 text-success">
                        <span>الخصم:</span>
                        <span>-${order.discount.toLocaleString()} جنيه</span>
                    </div>
                    ` : ''}
                    <hr>
                    <div class="d-flex justify-content-between fw-bold fs-5">
                        <span>الإجمالي:</span>
                        <span class="text-primary">${order.total.toLocaleString()} جنيه</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    orderDetailsModal.show();
}

// Edit order status
function editOrderStatus(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    document.getElementById('status-order-id').value = orderId;
    document.getElementById('new-status').value = order.status;
    document.getElementById('status-notes').value = '';
    
    statusModal.show();
}

// Handle status change
function handleStatusChange(e) {
    e.preventDefault();
    
    const orderId = document.getElementById('status-order-id').value;
    const newStatus = document.getElementById('new-status').value;
    const notes = document.getElementById('status-notes').value;
    
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
        // Store old status for rollback if needed
        const oldStatus = orders[orderIndex].status;
        
        try {
            orders[orderIndex].status = newStatus;
            orders[orderIndex].lastUpdated = new Date().toISOString();
            
            if (notes) {
                if (!orders[orderIndex].statusHistory) {
                    orders[orderIndex].statusHistory = [];
                }
                orders[orderIndex].statusHistory.push({
                    status: newStatus,
                    notes: notes,
                    timestamp: new Date().toISOString()
                });
                orders[orderIndex].notes = notes;
            }
            
            // Save changes to localStorage immediately
            saveOrdersToStorage();
            
            statusModal.hide();
            showSuccess('تم تحديث حالة الطلب بنجاح!');
            loadOrders();
            updateStats();
            
            // Log the change
            console.log(`تم تغيير حالة الطلب ${orderId} من ${oldStatus} إلى ${newStatus}`);
            
        } catch (error) {
            // Rollback on error
            orders[orderIndex].status = oldStatus;
            console.error('خطأ في تحديث حالة الطلب:', error);
            showError('حدث خطأ في تحديث حالة الطلب');
        }
    } else {
        showError('لم يتم العثور على الطلب');
    }
}

// Delete order
function deleteOrder(orderId) {
    if (confirm('هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.')) {
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex !== -1) {
            try {
                // Store deleted order for potential recovery
                const deletedOrder = {...orders[orderIndex]};
                const deletedOrders = JSON.parse(localStorage.getItem('deletedOrders') || '[]');
                deletedOrders.unshift({
                    ...deletedOrder,
                    deletedAt: new Date().toISOString(),
                    deletedBy: 'admin'
                });
                
                // Keep only last 50 deleted orders
                if (deletedOrders.length > 50) {
                    deletedOrders.splice(50);
                }
                localStorage.setItem('deletedOrders', JSON.stringify(deletedOrders));
                
                // Remove from orders array
                orders.splice(orderIndex, 1);
                
                // Save changes to localStorage immediately
                saveOrdersToStorage();
                
                showSuccess('تم حذف الطلب بنجاح! (يمكن استرداده من سجل المحذوفات)');
                filterOrders(); // Re-apply filters
                updateStats();
                
                console.log(`تم حذف الطلب ${orderId} وحفظه في سجل المحذوفات`);
                
            } catch (error) {
                console.error('خطأ في حذف الطلب:', error);
                showError('حدث خطأ في حذف الطلب');
            }
        } else {
            showError('لم يتم العثور على الطلب');
        }
    }
}

// Print order
document.getElementById('print-order')?.addEventListener('click', function() {
    window.print();
});

// Export functions
document.getElementById('export-excel')?.addEventListener('click', function() {
    showSuccess('سيتم تصدير البيانات إلى Excel قريباً!');
});

document.getElementById('export-pdf')?.addEventListener('click', function() {
    showSuccess('سيتم تصدير البيانات إلى PDF قريباً!');
});

// Create manual backup
function createBackup() {
    try {
        const realOrders = orders.filter(order => !order.id.startsWith('ORD0012'));
        const backupKey = 'storeOrdersManualBackup_' + new Date().toISOString().replace(/[:.]/g, '-');
        localStorage.setItem(backupKey, JSON.stringify(realOrders));
        showSuccess('تم إنشاء نسخة احتياطية يدوية بنجاح!');
        console.log(`تم حفظ النسخة الاحتياطية في المفتاح: ${backupKey}`);
    } catch (error) {
        console.error('خطأ في النسخ الاحتياطي:', error);
        showError('حدث خطأ أثناء إنشاء النسخة الاحتياطية');
    }
}

// Show recovery options
function showRecoveryOptions() {
    try {
        // البحث عن جميع النسخ الاحتياطية اليدوية
        const backups = Object.keys(localStorage).filter(key => key.startsWith('storeOrdersManualBackup_'));
        if (backups.length === 0) {
            showError('لا توجد نسخ احتياطية يدوية متاحة');
            return;
        }
        let options = backups.map((key, idx) => `<option value="${key}">${key.replace('storeOrdersManualBackup_', '')}</option>`).join('');
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content border-0 shadow-lg">
                    <div class="modal-body text-center p-4">
                        <h5 class="mb-3">استرداد نسخة احتياطية</h5>
                        <select id="backup-select" class="form-select mb-3">${options}</select>
                        <button type="button" class="btn btn-success" id="restore-backup-btn">استرداد</button>
                        <button type="button" class="btn btn-secondary ms-2" data-bs-dismiss="modal">إلغاء</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const recoveryModal = new bootstrap.Modal(modal);
        recoveryModal.show();
        modal.querySelector('#restore-backup-btn').onclick = function() {
            const selectedKey = modal.querySelector('#backup-select').value;
            const backupOrders = JSON.parse(localStorage.getItem(selectedKey) || '[]');
            if (backupOrders.length > 0) {
                localStorage.setItem('storeOrders', JSON.stringify(backupOrders));
                orders = [...backupOrders, ...sampleOrders];
                saveOrdersToStorage();
                showSuccess('تم استرداد البيانات بنجاح!');
                if (isLoggedIn) {
                    loadOrders();
                    updateStats();
                }
            } else {
                showError('النسخة الاحتياطية فارغة');
            }
            recoveryModal.hide();
            document.body.removeChild(modal);
        };
        modal.querySelector('[data-bs-dismiss="modal"]').onclick = function() {
            recoveryModal.hide();
            document.body.removeChild(modal);
        };
    } catch (error) {
        console.error('خطأ في الاسترداد:', error);
        showError('حدث خطأ أثناء استرداد البيانات');
    }
}

// Show success message
function showSuccess(message) {
    showMessage(message, 'success');
}

// Show error message
function showError(message) {
    showMessage(message, 'error');
}

// Show message
function showMessage(message, type) {
    // Remove existing messages
    document.querySelectorAll('.alert-custom').forEach(el => el.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-custom alert-${type}-custom position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; max-width: 400px;';
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close float-end" onclick="this.parentElement.remove()"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}
