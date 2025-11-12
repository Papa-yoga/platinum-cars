const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const { nanoid } = require('nanoid');

const adapter = new JSONFile(path.join(__dirname, '../db/data.json'));
const defaultData = { users: [], cars: [], offers: [], finance: [] };
const db = new Low(adapter, defaultData);

async function listCars(req, res) {
    await db.read();
    db.data ||= defaultData;
    res.json({ ok: true, cars: db.data.cars });
}

async function getCar(req, res) {
    await db.read();
    const car = (db.data.cars || []).find(c => c.id === req.params.id);
    if (!car) return res.status(404).json({ ok: false });
    res.json({ ok: true, car });
}

async function createCar(req, res) {
    await db.read();
    const imgs = (req.files || []).map(f => '/public/images/' + f.filename);
    const body = req.body;
    const car = {
        id: nanoid(),
        vin: body.vin || null,
        make: body.make || 'Unknown',
        model: body.model || 'Unknown',
        year: body.year || null,
        mileage: body.mileage || null,
        transmission: body.transmission || null,
        fuel: body.fuel || null,
        price: body.price || null,
        location: body.location || null,
        images: imgs,
        status: body.status || 'available',
        createdAt: new Date().toISOString()
    };
    db.data.cars.push(car);
    await db.write();
    res.json({ ok: true, car });
}

async function updateCar(req, res) {
    await db.read();
    const car = (db.data.cars || []).find(c => c.id === req.params.id);
    if (!car) return res.status(404).json({ ok: false });
    Object.assign(car, req.body);
    await db.write();
    res.json({ ok: true, car });
}

async function deleteCar(req, res) {
    await db.read();
    db.data.cars = (db.data.cars || []).filter(c => c.id !== req.params.id);
    await db.write();
    res.json({ ok: true });
}

module.exports = { listCars, getCar, createCar, updateCar, deleteCar };
