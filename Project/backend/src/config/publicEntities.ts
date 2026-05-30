/** Ko'rish paneli uchun ochiq (faqat READ) modullar */
export const PUBLIC_ENTITIES = new Set([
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
export const PRIVATE_ENTITIES = new Set([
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

export function getPublicWhere(entity: string): Record<string, unknown> {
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
