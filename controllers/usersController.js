const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const { nanoid } = require('nanoid');

const adapter = new JSONFile(path.join(__dirname, '../db/data.json'));
const defaultData = { users: [], cars: [], offers: [], finance: [] };
const db = new Low(adapter, defaultData);

// دالة لتهيئة البيانات
async function initDB() {
    await db.read();
    db.data ||= defaultData;
    await db.write();
}

async function listUsers(req, res) {
    await initDB();
    res.json({ ok: true, users: db.data.users });
}

async function createUser(req, res) {
    await initDB();
    const { username, password, role } = req.body;
    const user = {
        id: nanoid(),
        username,
        password,
        role: role || 'user',
        createdAt: new Date().toISOString()
    };
    db.data.users.push(user);
    await db.write();
    res.json({ ok: true, user });
}

async function login(req, res) {
    await initDB();
    const { username, password } = req.body;
    const user = db.data.users.find(u => u.username === username && u.password === password);
    
    if (user) {
        res.json({ ok: true, user: { id: user.id, username: user.username, role: user.role } });
    } else {
        res.status(401).json({ ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
}

module.exports = { listUsers, createUser, login };
