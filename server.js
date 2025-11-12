require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const session = require('express-session');

const app = express();

// Middleware الأساسي أولاً
app.use(helmet());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// إعداد الجلسات
app.use(session({
    secret: process.env.SESSION_SECRET || 'platinum-cars-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, 
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));

// Middleware للتحقق من تسجيل الدخول
const requireAuth = (req, res, next) => {
    if (req.session.user && req.session.user.email === 'Ayman500t@gmail.com') {
        next();
    } else {
        res.redirect('/login');
    }
};

const requireCustomerAuth = (req, res, next) => {
    if (req.session.customer) {
        next();
    } else {
        res.redirect('/customer-login');
    }
};

// إعدادات العرض
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/public', express.static(path.join(__dirname, 'public')));

// المسارات العامة
app.get('/', (req, res) => {
    res.render('index', { 
        title: 'معرض بلاتينيوم للسيارات الفاخرة',
        user: req.session.user,
        customer: req.session.customer
    });
});

// صفحات الأقسام
app.get('/cars', (req, res) => {
    res.render('sections/cars', { 
        title: 'السيارات - بلاتينيوم',
        user: req.session.user,
        customer: req.session.customer
    });
});

app.get('/finance', (req, res) => {
    res.render('sections/finance', { 
        title: 'التمويل - بلاتينيوم',
        user: req.session.user,
        customer: req.session.customer
    });
});

app.get('/valuation', (req, res) => {
    res.render('sections/valuation', { 
        title: 'تثمين السيارات - بلاتينيوم',
        user: req.session.user,
        customer: req.session.customer
    });
});

app.get('/offers', (req, res) => {
    res.render('sections/offers', { 
        title: 'العروض - بلاتينيوم',
        user: req.session.user,
        customer: req.session.customer
    });
});

app.get('/gallery', (req, res) => {
    res.render('sections/gallery', { 
        title: 'معرض الصور - بلاتينيوم',
        user: req.session.user,
        customer: req.session.customer
    });
});

// نظام تسجيل الدخول
app.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/admin');
    }
    res.render('auth/login', { error: null });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    if (email === 'Ayman500t@gmail.com' && password === 'Pingo22@') {
        req.session.user = { 
            email: email, 
            name: 'مدير النظام',
            role: 'admin',
            loginTime: new Date()
        };
        return res.redirect('/admin');
    } else {
        res.render('auth/login', { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }
});

app.get('/customer-login', (req, res) => {
    if (req.session.customer) {
        return res.redirect('/customer-dashboard');
    }
    res.render('auth/customer-login', { error: null });
});

app.get('/customer-register', (req, res) => {
    res.render('auth/customer-register', { error: null });
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// مسارات API
const usersRoutes = require('./routes/users');
app.use('/api/users', usersRoutes);

const financeRoutes = require('./routes/finance');
app.use('/api/finance', financeRoutes);

const offersRoutes = require('./routes/offers');
app.use('/api/offers', offersRoutes);

const carsRoutes = require('./routes/cars');
app.use('/api/cars', carsRoutes);

const valuationRoutes = require('./routes/valuation');
app.use('/api/valuation', valuationRoutes);

// المسارات المحمية
app.get('/admin', requireAuth, (req, res) => {
    res.render('admin', { user: req.session.user });
});

app.get('/customer-dashboard', requireCustomerAuth, (req, res) => {
    res.render('customer/dashboard', { 
        customer: req.session.customer,
        user: req.session.user
    });
});

// rate limiting
const limiter = rateLimit({ 
    windowMs: 15 * 60 * 1000, // 15 دقيقة
    max: 100 // حد 100 طلب لكل IP
});
app.use(limiter);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`🚗 Platinum Cars Server running at http://localhost:${PORT}`);
    console.log(`🔐 Admin Login: Ayman500t@gmail.com / Pingo22@`);
});

// ==========================================
// 🚀 نظام الإعدادات الديناميكي - الإضافات
// ==========================================

// استيراد نظام الإعدادات
const dynamicConfig = require('./middlewares/dynamic-config');
const settingsRoutes = require('./routes/settings');

// تطبيق ميدلوير الإعدادات على جميع الصفحات
app.use(dynamicConfig);

// إضافة مسارات الإعدادات
app.use('/api/settings', settingsRoutes);
app.get('/admin/settings', requireAuth, (req, res) => {
    res.render('admin/settings', { 
        title: 'الإعدادات - بلاتينيوم',
        user: req.session.user 
    });
});

console.log('✅ نظام الإعدادات الديناميكي مفعل!');
