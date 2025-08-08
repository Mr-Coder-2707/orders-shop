// ملف المنتجات - products.js
const products = [
    {
        id: 1,
        name: "iPhone 15 Pro Max",
        price: 85000,
        originalPrice: 95000,
        image: "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400&h=300&fit=crop",
        description: "أحدث هاتف من Apple مع معالج A17 Pro وكاميرات محسّنة",
        category: "iphone",
        features: ["شاشة 6.7 بوصة", "معالج A17 Pro", "كاميرا 48MP", "تخزين 256GB"],
        stock: 15,
        brand: "Apple"
    },
    {
        id: 2,
        name: "Samsung Galaxy S24 Ultra",
        price: 75000,
        originalPrice: 85000,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop",
        description: "هاتف Samsung الرائد مع شاشة مذهلة وأداء قوي",
        category: "samsung",
        features: ["شاشة 6.8 بوصة", "معالج Snapdragon 8 Gen 3", "كاميرا 200MP", "قلم S Pen"],
        stock: 12,
        brand: "Samsung"
    },
    {
        id: 3,
        name: "iPhone 14 Pro",
        price: 65000,
        originalPrice: 75000,
        image: "https://images.unsplash.com/photo-1663499482523-1c0c1bae5144?w=400&h=300&fit=crop",
        description: "iPhone 14 Pro مع Dynamic Island وكاميرا Pro",
        category: "iphone",
        features: ["شاشة 6.1 بوصة", "معالج A16 Bionic", "كاميرا 48MP", "Dynamic Island"],
        stock: 8,
        brand: "Apple"
    },
    {
        id: 4,
        name: "Samsung Galaxy S23",
        price: 45000,
        originalPrice: 55000,
        image: "https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=400&h=300&fit=crop",
        description: "Samsung Galaxy S23 بتصميم أنيق وأداء ممتاز",
        category: "samsung",
        features: ["شاشة 6.1 بوصة", "معالج Snapdragon 8 Gen 2", "كاميرا 50MP", "تخزين 128GB"],
        stock: 20,
        brand: "Samsung"
    },
    {
        id: 5,
        name: "AirPods Pro 2",
        price: 15000,
        originalPrice: 18000,
        image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400&h=300&fit=crop",
        description: "سماعات AirPods Pro بخاصية إلغاء الضوضاء المتقدمة",
        category: "accessories",
        features: ["إلغاء الضوضاء", "شريحة H2", "مقاومة للماء", "عمر بطارية 30 ساعة"],
        stock: 25,
        brand: "Apple"
    },
    {
        id: 6,
        name: "Samsung Galaxy Buds2 Pro",
        price: 12000,
        originalPrice: 15000,
        image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=300&fit=crop",
        description: "سماعات Samsung اللاسلكية مع جودة صوت عالية",
        category: "accessories",
        features: ["Hi-Fi 24bit", "إلغاء الضوضاء", "مقاومة للماء", "شحن لاسلكي"],
        stock: 18,
        brand: "Samsung"
    },
    {
        id: 7,
        name: "iPhone 13",
        price: 42000,
        originalPrice: 50000,
        image: "https://images.unsplash.com/photo-1632633173522-3f1b3b2dc09a?w=400&h=300&fit=crop",
        description: "iPhone 13 بكاميرا مزدوجة وأداء قوي",
        category: "iphone",
        features: ["شاشة 6.1 بوصة", "معالج A15 Bionic", "كاميرا مزدوجة", "تخزين 128GB"],
        stock: 10,
        brand: "Apple"
    },
    {
        id: 8,
        name: "شاحن لاسلكي سريع",
        price: 3500,
        originalPrice: 4500,
        image: "https://images.unsplash.com/photo-1583394838485-50c0ef2b3a1b?w=400&h=300&fit=crop",
        description: "شاحن لاسلكي سريع متوافق مع جميع الهواتف",
        category: "accessories",
        features: ["شحن سريع 15W", "متوافق مع iPhone و Samsung", "تصميم أنيق", "مؤشر LED"],
        stock: 30,
        brand: "Anker"
    },
    {
        id: 9,
        name: "Xiaomi 13 Pro",
        price: 35000,
        originalPrice: 40000,
        image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=300&fit=crop",
        description: "Xiaomi 13 Pro بكاميرا Leica وشحن سريع",
        category: "android",
        features: ["شاشة 6.73 بوصة", "معالج Snapdragon 8 Gen 2", "كاميرا Leica", "شحن 120W"],
        stock: 14,
        brand: "Xiaomi"
    },
    {
        id: 10,
        name: "كفر حماية شفاف",
        price: 800,
        originalPrice: 1200,
        image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop",
        description: "كفر حماية شفاف عالي الجودة مقاوم للصدمات",
        category: "accessories",
        features: ["مقاوم للصدمات", "شفاف تماماً", "حماية للكاميرا", "سهل التركيب"],
        stock: 50,
        brand: "Generic"
    }
];

// تصدير المنتجات للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = products;
}
