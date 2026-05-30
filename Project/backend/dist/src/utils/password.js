"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePasswordStrength = validatePasswordStrength;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.needsRehash = needsRehash;
const bcrypt_1 = __importDefault(require("bcrypt"));
const BCRYPT_ROUNDS = 12;
function validatePasswordStrength(password) {
    const errors = [];
    if (password.length < 8) {
        errors.push("Parol kamida 8 ta belgidan iborat bo‘lishi kerak");
    }
    if (!/[a-z]/.test(password)) {
        errors.push("Kamida bitta kichik harf bo‘lishi kerak");
    }
    if (!/[A-Z]/.test(password)) {
        errors.push("Kamida bitta katta harf bo‘lishi kerak");
    }
    if (!/[0-9]/.test(password)) {
        errors.push("Kamida bitta raqam bo‘lishi kerak");
    }
    if (!/[^a-zA-Z0-9]/.test(password)) {
        errors.push("Kamida bitta maxsus belgi bo‘lishi kerak (!@#$% va h.k.)");
    }
    return { valid: errors.length === 0, errors };
}
async function hashPassword(password) {
    return bcrypt_1.default.hash(password, BCRYPT_ROUNDS);
}
async function verifyPassword(password, hash) {
    return bcrypt_1.default.compare(password, hash);
}
async function needsRehash(hash) {
    try {
        return bcrypt_1.default.getRounds(hash) < BCRYPT_ROUNDS;
    }
    catch {
        return true;
    }
}
