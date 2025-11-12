const siteConfig = require('../config/site-config');

function dynamicConfig(req, res, next) {
  // حقن الإعدادات في جميع الصفحات
  res.locals.site = siteConfig.site;
  res.locals.theme = siteConfig.theme;
  res.locals.contact = siteConfig.contact;
  res.locals.sections = siteConfig.sections;
  res.locals.texts = siteConfig.texts;
  
  // تطبيق الألوان ديناميكياً
  res.locals.cssVariables = `
    :root {
      --primary: ${siteConfig.theme.primary};
      --secondary: ${siteConfig.theme.secondary};
      --accent: ${siteConfig.theme.accent};
      --background: ${siteConfig.theme.background};
      --text: ${siteConfig.theme.text};
    }
  `;
  
  next();
}

module.exports = dynamicConfig;
