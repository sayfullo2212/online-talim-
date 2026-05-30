"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRIVATE_ENTITIES = exports.PUBLIC_ENTITIES = void 0;
exports.getPublicWhere = getPublicWhere;
/** Ko'rish paneli uchun ochiq (faqat READ) modullar */
exports.PUBLIC_ENTITIES = new Set([
    "news",
    "siteOverview",
    "quickMenuItem",
    "course",
    "material",
    "task",
    "test",
    "subject",
    "libraryResource",
    "certificate",
    "notification",
    "forumTopic",
    "forumPost",
    "gamificationBadge",
    "chatMessage",
    "chatRoom",
    "gradingRule",
    "activityLog",
]);
/** Hech qachon ochiq bo'lmaydigan modullar */
exports.PRIVATE_ENTITIES = new Set([
    "user",
    "rolePermission",
    "systemLog",
    "backupRecord",
    "appSetting",
    "testResult",
    "testQuestion",
    "activityLog",
    "gradingRule",
    "userBadge",
    "enrollment",
]);
function getPublicWhere(entity) {
    switch (entity) {
        case "news":
            return { status: "published" };
        case "course":
        case "subject":
        case "libraryResource":
        case "task":
        case "test":
        case "gamificationBadge":
        case "chatRoom":
        case "forumTopic":
            return { status: "active" };
        case "quickMenuItem":
            return { active: true };
        case "siteOverview":
            return { status: "active" };
        case "notification":
            return { status: "sent" };
        case "certificate":
            return { status: "active" };
        default:
            return {};
    }
}
