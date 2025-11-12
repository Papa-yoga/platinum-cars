const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// جلب الإعدادات الحالية
router.get('/', (req, res) => {
    try {
        const configPath = path.join(__dirname, '../config/site-config.js');
        const config = require(configPath);
        res.json({ success: true, settings: config });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// تحديث الإعدادات
router.post('/update', (req, res) => {
    try {
        const newSettings = req.body;
        const configPath = path.join(__dirname, '../config/site-config.js');
        
        // تحديث الإعدادات
        const config = require(configPath);
        
        // دمج الإعدادات الجديدة مع القديمة
        const updatedConfig = {
            ...config,
            site: { ...config.site, ...newSettings.site },
            theme: { ...config.theme, ...newSettings.theme },
            texts: { ...config.texts, ...newSettings.texts }
        };

        // حفظ في الملف
        const configContent = `module.exports = ${JSON.stringify(updatedConfig, null, 2)};`;
        fs.writeFileSync(configPath, configContent, 'utf8');

        res.json({ 
            success: true, 
            message: 'تم تحديث الإعدادات بنجاح',
            settings: updatedConfig 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
