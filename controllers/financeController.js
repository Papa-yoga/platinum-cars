const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');

const adapter = new JSONFile(path.join(__dirname, '../db/data.json'));
const defaultData = { 
    users: [], 
    cars: [], 
    offers: [], 
    finance: [],
    banks: [
        // البنوك الرسمية في عمان
        { id: 'bank_muscat', name: 'بنك مسقط', annualRate: 5.5, type: 'bank' },
        { id: 'nbo', name: 'البنك الوطني العماني (NBO)', annualRate: 5.8, type: 'bank' },
        { id: 'bank_dhofar', name: 'بنك ظفار', annualRate: 6.2, type: 'bank' },
        { id: 'sohar_int', name: 'بنك صحار الدولي', annualRate: 5.9, type: 'bank' },
        { id: 'ahli_bank', name: 'أهلي بنك', annualRate: 6.5, type: 'bank' },
        { id: 'oman_arab_bank', name: 'بنك عمان العربي', annualRate: 6.3, type: 'bank' },
        { id: 'hsbc', name: 'HSBC عمان', annualRate: 6.8, type: 'bank' },
        { id: 'qnb', name: 'QNB عمان', annualRate: 5.8, type: 'bank' },
        { id: 'first_abu_dhabi', name: 'بنك أبوظبي الأول', annualRate: 5.7, type: 'bank' },
        { id: 'bank_nizwa', name: 'بنك نزوى', annualRate: 6.0, type: 'bank' },
        
        // البنوك الإسلامية
        { id: 'alizz_islamic', name: 'بنك العز الإسلامي', annualRate: 5.0, type: 'islamic' },
        { id: 'bank_dhofar_islamic', name: 'بنك ظفار الإسلامي', annualRate: 5.2, type: 'islamic' },
        { id: 'meethaq_islamic', name: 'ميثاق للتمويل الإسلامي', annualRate: 5.1, type: 'islamic' },
        
        // شركات التمويل
        { id: 'al_omaniya', name: 'الشركة العمانية للتمويل', annualRate: 7.5, type: 'finance' },
        { id: 'united_finance', name: 'الشركة المتحدة للتمويل', annualRate: 7.8, type: 'finance' },
        { id: 'taageer_finance', name: 'شركة تعمير للتمويل', annualRate: 8.0, type: 'finance' },
        { id: 'al_watania_finance', name: 'الوطنية للتمويل', annualRate: 7.2, type: 'finance' },
        { id: 'muscat_finance', name: 'مسقط للتمويل', annualRate: 7.0, type: 'finance' },
        { id: 'oman_united_finance', name: 'عمان المتحدة للتمويل', annualRate: 7.9, type: 'finance' },
        { id: 'sharq_finance', name: 'الشرق للتمويل', annualRate: 8.2, type: 'finance' }
    ]
};
const db = new Low(adapter, defaultData);

async function initDB() {
    await db.read();
    db.data ||= defaultData;
    await db.write();
}

// الحصول على جميع مزودي التمويل
async function listProviders(req, res) {
    await initDB();
    const banks = db.data.banks.filter(b => b.type === 'bank' || b.type === 'islamic');
    const financeCompanies = db.data.banks.filter(b => b.type === 'finance');
    
    res.json({ 
        ok: true, 
        banks, 
        financeCompanies,
        allProviders: db.data.banks 
    });
}

// حاسبة التمويل المحسنة
function calculateMonthlyPayment(principal, annualRate, months) {
    if (months <= 0 || principal <= 0) return 0;
    
    const monthlyRate = annualRate / 100 / 12;
    if (monthlyRate === 0) return principal / months;
    
    return principal * monthlyRate * Math.pow(1 + monthlyRate, months) / 
           (Math.pow(1 + monthlyRate, months) - 1);
}

// حساب التمويل مع تفاصيل كاملة
async function calculate(req, res) {
    try {
        const { price, downPayment = 0, tenureMonths = 60, providerId } = req.body;
        
        const principal = parseFloat(price) - parseFloat(downPayment);
        
        if (principal <= 0) {
            return res.status(400).json({ 
                ok: false, 
                error: 'المبلغ المتبقي بعد الدفعة الأولى يجب أن يكون أكبر من الصفر' 
            });
        }

        await initDB();
        
        // البحث عن مزود التمويل
        let provider = db.data.banks.find(b => b.id === providerId);
        const defaultRate = 7.0; // سعر افتراضي إذا لم يتم اختيار بنك
        
        const annualRate = provider ? provider.annualRate : defaultRate;
        const monthlyPayment = calculateMonthlyPayment(principal, annualRate, parseInt(tenureMonths));
        
        // تفاصيل إضافية
        const totalPayment = monthlyPayment * tenureMonths;
        const totalInterest = totalPayment - principal;
        
        res.json({
            ok: true,
            principal: principal.toFixed(3),
            annualRate: annualRate.toFixed(2),
            monthly: monthlyPayment.toFixed(3),
            tenureMonths: parseInt(tenureMonths),
            totalPayment: totalPayment.toFixed(3),
            totalInterest: totalInterest.toFixed(3),
            provider: provider ? provider.name : 'معدل افتراضي'
        });
        
    } catch (error) {
        res.status(500).json({ 
            ok: false, 
            error: 'حدث خطأ في الحساب: ' + error.message 
        });
    }
}

// الحصول على أفضل العروض
async function getBestOffers(req, res) {
    await initDB();
    
    const { price, downPayment = 0, tenureMonths = 60 } = req.body;
    const principal = parseFloat(price) - parseFloat(downPayment);
    
    if (principal <= 0) {
        return res.status(400).json({ ok: false, error: 'مبلغ غير صحيح' });
    }

    // ترتيب البنوك حسب أفضل سعر
    const sortedProviders = [...db.data.banks]
        .sort((a, b) => a.annualRate - b.annualRate)
        .slice(0, 5); // أفضل 5 عروض

    const offers = sortedProviders.map(provider => {
        const monthly = calculateMonthlyPayment(principal, provider.annualRate, tenureMonths);
        const totalPayment = monthly * tenureMonths;
        const totalInterest = totalPayment - principal;
        
        return {
            provider: provider.name,
            annualRate: provider.annualRate,
            monthly: monthly.toFixed(3),
            totalPayment: totalPayment.toFixed(3),
            totalInterest: totalInterest.toFixed(3),
            type: provider.type
        };
    });

    res.json({ ok: true, offers });
}

module.exports = { 
    listProviders, 
    calculate, 
    getBestOffers 
};
