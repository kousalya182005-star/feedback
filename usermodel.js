const db = require('../db');

const generateUniqueUsername = async (baseUsername, phone) => {
    const cleanedPhone = String(phone).replace(/\D/g, '');
    const base = (baseUsername || `user${cleanedPhone.slice(-4)}`).trim();

    const existing = await findUserByUsername(base);
    if (!existing) {
        return base;
    }

    const phoneSuffix = cleanedPhone.slice(-4) || Date.now().toString().slice(-4);
    const candidate = `${base}_${phoneSuffix}`;
    const existingWithPhone = await findUserByUsername(candidate);
    if (!existingWithPhone) {
        return candidate;
    }

    return `${candidate}_${Date.now().toString().slice(-4)}`;
};

const createUser = async (username, phone, password, otp) => {
    const safeUsername = await generateUniqueUsername(username, phone);

    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO users(username, phone, password, otp, created_at) VALUES(?, ?, ?, ?, ?)',
            [safeUsername, phone, password, otp || null, new Date().toISOString()],
            function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ id: this.lastID, username: safeUsername, phone, password, otp: otp || null });
            }
        );
    });
};

const findUserByUsername = async (username) => {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row || null);
        });
    });
};

const updateLastLoginTime = async (username) => {
    return new Promise((resolve, reject) => {
        db.run('UPDATE users SET last_login = ? WHERE username = ?', [new Date().toISOString(), username], function (err) {
            if (err) {
                reject(err);
                return;
            }
            resolve(this.changes);
        });
    });
};

const findUserByPhone = async (phone) => {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row || null);
        });
    });
};

module.exports = {
    createUser,
    findUserByUsername,
    findUserByPhone,
    updateLastLoginTime,
};