const db = require('../db/connection');
const bcrypt = require('bcryptjs');
const { sign } = require('../utils/jwt');
const CODE_INTERVAL = 60;
const SALT_ROUNDS = 10;
const codeStore = new Map();
const USER_COLS = 'id, wechat_unionid, phone, nickname, avatar, role, bio, verified_at, created_at, updated_at';
function generateCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
}
function makeAuthResponse(user) {
    const token = sign({
        id: user.id,
        role: user.role
    });
    const { password, ...safeUser } = user;
    return {
        ok: true,
        token,
        user: safeUser
    };
}
function insertAndReturnUser(sql, ...params) {
    const result = db.prepare(sql).run(...params);
    return db.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`).get(result.lastInsertRowid);
}
function resolveAccountLookup(account) {
    const isPhone = /^1\d{10}$/.test(account);
    return {
        isPhone,
        field: isPhone ? 'phone' : 'nickname',
        existingStmt: isPhone ? db.prepare('SELECT id, password FROM users WHERE phone = ?') : db.prepare('SELECT id, password FROM users WHERE nickname = ?'),
        userStmt: isPhone ? db.prepare(`SELECT ${USER_COLS} FROM users WHERE phone = ?`) : db.prepare(`SELECT ${USER_COLS} FROM users WHERE nickname = ?`)
    };
}

// --- SMS login ---

function sendSmsCode(phone) {
    const lastSent = codeStore.get(phone + '_ts');
    if (lastSent && Date.now() - lastSent < CODE_INTERVAL * 1000) {
        const remain = Math.ceil(CODE_INTERVAL - (Date.now() - lastSent) / 1000);
        return {
            ok: false,
            message: `请等待 ${remain} 秒后再发送`
        };
    }
    const code = generateCode();
    codeStore.set(phone, code);
    codeStore.set(phone + '_ts', Date.now());
    console.log(`[SMS] ${phone}: ${code}`);
    return {
        ok: true,
        code
    };
}
function verifyCode(phone, code) {
    const stored = codeStore.get(phone);
    if (stored && stored === code) {
        codeStore.delete(phone);
        codeStore.delete(phone + '_ts');
        return true;
    }
    return false;
}
function loginByPhone(phone, code, nickname) {
    if (!verifyCode(phone, code)) {
        return {
            ok: false,
            message: '验证码错误或已过期'
        };
    }
    let user = db.prepare(`SELECT ${USER_COLS} FROM users WHERE phone = ?`).get(phone);
    if (!user) {
        user = insertAndReturnUser('INSERT INTO users (phone, nickname, role) VALUES (?, ?, ?)', phone, nickname || phone, 'user');
    }
    return makeAuthResponse(user);
}
function loginByWechat(unionid, nickname, avatar) {
    let user = db.prepare(`SELECT ${USER_COLS} FROM users WHERE wechat_unionid = ?`).get(unionid);
    if (!user) {
        user = insertAndReturnUser('INSERT INTO users (wechat_unionid, nickname, avatar, role) VALUES (?, ?, ?, ?)', unionid, nickname || '微信用户', avatar || '', 'user');
    }
    return makeAuthResponse(user);
}
function bindPhone(userId, phone) {
    const existing = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(phone, userId);
    if (existing) {
        return {
            ok: false,
            message: '该手机号已被绑定'
        };
    }
    db.prepare("UPDATE users SET phone = ?, updated_at = datetime('now') WHERE id = ?").run(phone, userId);
    return {
        ok: true
    };
}

// --- Password login ---

function hashPassword(password) {
    return bcrypt.hashSync(password, SALT_ROUNDS);
}
function checkPassword(password, hash) {
    return bcrypt.compareSync(password, hash);
}
function registerByPassword(account, password, nickname) {
    const { isPhone, existingStmt } = resolveAccountLookup(account);
    if (existingStmt.get(account)) {
        return {
            ok: false,
            message: isPhone ? '该手机号已被注册' : '该昵称已被使用'
        };
    }
    const hashed = hashPassword(password);
    const user = isPhone
        ? insertAndReturnUser('INSERT INTO users (phone, password, nickname, role) VALUES (?, ?, ?, ?)', account, hashed, nickname || account, 'user')
        : insertAndReturnUser('INSERT INTO users (nickname, password, role) VALUES (?, ?, ?)', account, hashed, 'user');
    return makeAuthResponse(user);
}
function loginByPassword(account, password) {
    const { userStmt } = resolveAccountLookup(account);
    const user = userStmt.get(account);
    if (!user) {
        return {
            ok: false,
            message: '账号不存在'
        };
    }
    const fullUser = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id);
    if (!fullUser.password) {
        return {
            ok: false,
            message: '该账号未设置密码，请使用验证码登录'
        };
    }
    if (!checkPassword(password, fullUser.password)) {
        return {
            ok: false,
            message: '密码错误'
        };
    }
    return makeAuthResponse(user);
}
function setPassword(userId, password) {
    const hashed = hashPassword(password);
    db.prepare("UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?").run(hashed, userId);
    return {
        ok: true
    };
}
module.exports = {
    sendSmsCode,
    loginByPhone,
    loginByWechat,
    bindPhone,
    registerByPassword,
    loginByPassword,
    setPassword
};
