const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const { nanoid } = require('nanoid');
const multer = require('multer');
const fs = require('fs');

// إنشاء المجلدات إذا لم تكن موجودة
const uploadsDir = path.join(__dirname, '../public/uploads');
const valuationsDir = path.join(__dirname, '../public/uploads/valuations');
const documentsDir = path.join(__dirname, '../public/uploads/documents');

[uploadsDir, valuationsDir, documentsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// إعداد multer لرفع الملفات
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === 'idCard' || file.fieldname === 'ownership') {
            cb(null, documentsDir);
        } else {
            cb(null, valuationsDir);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fieldName = file.fieldname === 'idCard' ? 'id-card' : 
                         file.fieldname === 'ownership' ? 'ownership' : 'car';
        cb(null, fieldName + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('يسمح برفع الصور فقط!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB حد أقصى
        files: 6 // 6 ملفات كحد أقصى (2 وثيقتين + 4 صور)
    },
    fileFilter: fileFilter
}).fields([
    { name: 'idCard', maxCount: 1 },
    { name: 'ownership', maxCount: 1 },
    { name: 'carImages', maxCount: 4 }
]);

const adapter = new JSONFile(path.join(__dirname, '../db/data.json'));
const defaultData = { 
    users: [], 
    cars: [], 
    offers: [], 
    finance: [],
    valuations: []
};
const db = new Low(adapter, defaultData);

async function initDB() {
    await db.read();
    db.data ||= defaultData;
    await db.write();
}

async function listValuationCompanies(req, res) {
    await initDB();
    res.json({ ok: true, companies: db.data.valuationCompanies || [] });
}

async function submitValuationRequest(req, res) {
    // معالجة رفع الملفات أولاً
    upload(req, res, async function(err) {
        if (err) {
            return res.status(400).json({ 
                ok: false, 
                error: err.message 
            });
        }

        await initDB();
        
        const {
            customerName,
            customerPhone,
            customerEmail,
            carMake,
            carModel,
            carYear,
            modelYear,
            carMileage,
            chassisNumber,
            carCondition,
            financialInstitution,
            whatsappNumber,
            civilNumber,
            notes
        } = req.body;

        // معالجة الملفات المرفوعة
        const files = req.files;
        const uploadedFiles = {
            idCard: files.idCard ? `/public/uploads/documents/${files.idCard[0].filename}` : null,
            ownership: files.ownership ? `/public/uploads/documents/${files.ownership[0].filename}` : null,
            carImages: files.carImages ? files.carImages.map(file => 
                `/public/uploads/valuations/${file.filename}`
            ) : []
        };

        // التحقق من الملفات المطلوبة
        if (!uploadedFiles.idCard || !uploadedFiles.ownership || uploadedFiles.carImages.length === 0) {
            return res.status(400).json({
                ok: false,
                error: 'جميع الملفات المطلوبة (البطاقة الشخصية، الملكية، صور السيارة) يجب رفعها'
            });
        }

        // إنشاء رقم معاملة فريد
        const transactionId = 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();

        const valuation = {
            id: nanoid(),
            transactionId,
            customerName,
            customerPhone,
            customerEmail: customerEmail || '',
            whatsappNumber,
            civilNumber,
            carMake,
            carModel,
            carYear: parseInt(carYear),
            modelYear: parseInt(modelYear),
            carMileage: parseInt(carMileage),
            chassisNumber,
            carCondition,
            financialInstitution,
            documents: {
                idCard: uploadedFiles.idCard,
                ownership: uploadedFiles.ownership,
                carImages: uploadedFiles.carImages
            },
            notes: notes || '',
            status: 'pending',
            estimatedValue: null,
            assignedTo: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        db.data.valuations.push(valuation);
        await db.write();

        // محاكاة إرسال رسالة واتساب
        simulateWhatsAppNotification(valuation);

        res.json({ 
            ok: true, 
            valuation,
            message: 'تم تقديم طلب التثمين بنجاح، سيصلك تأكيد على الواتساب خلال دقائق'
        });
    });
}

async function listValuationRequests(req, res) {
    await initDB();
    res.json({ ok: true, valuations: db.data.valuations || [] });
}

// دالة محاكاة إرسال رسالة واتساب
function simulateWhatsAppNotification(valuation) {
    console.log('📱 إرسال رسالة واتساب إلى:', valuation.whatsappNumber);
    console.log('💬 الرسالة:', 
        `مرحباً ${valuation.customerName}، 
        
تم استلام طلب تثمين سيارتك ${valuation.carMake} ${valuation.carModel} 
✅ رقم المعاملة: ${valuation.transactionId}
✅ البنك المختار: ${valuation.financialInstitution}

🏢 يرجى الحضور إلى معرض بلاتينيوم لاستلام التقرير الأصلي
📍 العنوان: مسقط، المعبيلة الجنوبية
📞 للاستفسار: 12345678

ملاحظة: يرجى إحضار المستندات الأصلية للتحقق`
    );
}

module.exports = { 
    listValuationCompanies, 
    submitValuationRequest, 
    listValuationRequests 
};
