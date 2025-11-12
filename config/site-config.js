module.exports = {
  // الإعدادات العامة
  site: {
    name: "🚗 بلاتينيوم للسيارات",
    description: "أفضل معرض سيارات فاخرة في سلطنة عمان",
    version: "1.0.0",
    language: "ar"
  },

  // الألوان والتصميم
  theme: {
    primary: "#1a365d",
    secondary: "#d4af37", 
    accent: "#3b82f6",
    background: "#0f172a",
    text: "#ffffff"
  },

  // معلومات الاتصال
  contact: {
    phone: "+968 1234 5678",
    email: "info@platinum-cars.com",
    address: "مسقط، السلطنة",
    whatsapp: "+968 1234 5678"
  },

  // الأقسام المتاحة
  sections: {
    cars: { enabled: true, name: "السيارات", order: 1 },
    finance: { enabled: true, name: "التمويل", order: 2 },
    valuation: { enabled: true, name: "التثمين", order: 3 },
    offers: { enabled: true, name: "العروض", order: 4 },
    gallery: { enabled: true, name: "المعرض", order: 5 }
  },

  // البنوك وشركات التمويل
  banks: [
    { id: 'bank_muscat', name: 'بنك مسقط', rate: 5.5, enabled: true },
    { id: 'bank_nizwa', name: 'بنك نزوى', rate: 6.0, enabled: true },
    { id: 'bank_dhofar', name: 'بنك ظفار', rate: 6.2, enabled: true },
    { id: 'alizz_islamic', name: 'بنك العز الإسلامي', rate: 5.0, enabled: true }
  ],

  // النصوص الديناميكية
  texts: {
    hero_title: "مرحباً بكم في معرض بلاتينيوم للسيارات",
    hero_description: "اكتشف تشكيلتنا الحصرية من السيارات الفاخرة بأفضل الأسعار",
    about_text: "نحن نقدم أفضل تجربة لشراء السيارات في سلطنة عمان",
    footer_text: "بلاتينيوم للسيارات - © 2024 جميع الحقوق محفوظة"
  }
};
