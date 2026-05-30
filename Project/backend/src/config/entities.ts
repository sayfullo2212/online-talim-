export interface EntityFieldMeta {
  name: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "select"
    | "date"
    | "boolean"
    | "url"
    | "relation";
  required?: boolean;
  relation?: "course";
  options?: { value: string; label: string }[];
}

export interface EntityMeta {
  key: string;
  label: string;
  labelUz: string;
  viewPage: string;
  group: string;
  searchable?: string[];
  filters?: string[];
  listFields: string[];
  fields: EntityFieldMeta[];
}

export const ENTITY_REGISTRY: Record<string, EntityMeta> = {
  news: {
    key: "news",
    label: "News",
    labelUz: "Yangiliklar",
    viewPage: "news",
    group: "asosiy",
    searchable: ["title", "summary"],
    listFields: ["title", "status", "publishedAt", "createdAt"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      { name: "summary", label: "Qisqacha", type: "textarea" },
      { name: "content", label: "Matn", type: "textarea", required: true },
      { name: "imageUrl", label: "Rasm URL", type: "url" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "draft", label: "Qoralama" },
          { value: "published", label: "Nashr qilingan" },
        ],
      },
      { name: "publishedAt", label: "Nashr sanasi", type: "date" },
    ],
  },
  siteOverview: {
    key: "siteOverview",
    label: "Site Overview",
    labelUz: "Sayt haqida",
    viewPage: "overview",
    group: "asosiy",
    listFields: ["section", "title", "order", "status"],
    fields: [
      { name: "section", label: "Bo'lim", type: "text", required: true },
      { name: "title", label: "Sarlavha", type: "text", required: true },
      { name: "content", label: "Matn", type: "textarea", required: true },
      { name: "icon", label: "Icon", type: "text" },
      { name: "order", label: "Tartib", type: "number" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "active", label: "Faol" },
          { value: "inactive", label: "Nofaol" },
        ],
      },
    ],
  },
  quickMenuItem: {
    key: "quickMenuItem",
    label: "Quick Menu",
    labelUz: "Tezkor menyu",
    viewPage: "quick-menu",
    group: "asosiy",
    listFields: ["label", "url", "order", "active"],
    fields: [
      { name: "label", label: "Nom", type: "text", required: true },
      { name: "icon", label: "Icon", type: "text" },
      { name: "url", label: "Havola", type: "text", required: true },
      { name: "order", label: "Tartib", type: "number" },
      { name: "active", label: "Faol", type: "boolean" },
    ],
  },
  course: {
    key: "course",
    label: "Courses",
    labelUz: "Kurslar",
    viewPage: "courses-list",
    group: "kurslar",
    searchable: ["title", "category"],
    listFields: ["title", "category", "teacher", "price", "status"],
    fields: [
      { name: "title", label: "Nomi", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea", required: true },
      { name: "price", label: "Narx", type: "number", required: true },
      { name: "imageUrl", label: "Rasm URL", type: "url" },
      { name: "category", label: "Kategoriya", type: "text" },
      { name: "teacher", label: "O'qituvchi", type: "text" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "active", label: "Faol" },
          { value: "inactive", label: "Nofaol" },
        ],
      },
      { name: "level", label: "Daraja", type: "text" },
    ],
  },
  material: {
    key: "material",
    label: "Materials",
    labelUz: "Materiallar",
    viewPage: "course-docs",
    group: "kurslar",
    filters: ["courseId", "type"],
    listFields: ["title", "type", "courseId", "createdAt"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      {
        name: "type",
        label: "Turi",
        type: "select",
        required: true,
        options: [
          { value: "document", label: "Hujjat" },
          { value: "video", label: "Video" },
          { value: "audio", label: "Audio" },
        ],
      },
      { name: "url", label: "URL / Fayl yo'li", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "duration", label: "Davomiylik (min)", type: "number" },
      { name: "courseId", label: "Kurs ID", type: "text", required: true },
    ],
  },
  task: {
    key: "task",
    label: "Tasks",
    labelUz: "Topshiriqlar",
    viewPage: "course-tasks",
    group: "kurslar",
    filters: ["courseId"],
    listFields: ["title", "courseId", "dueDate", "maxScore", "status"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea", required: true },
      { name: "courseId", label: "Kurs ID", type: "text", required: true },
      { name: "dueDate", label: "Muddat", type: "date" },
      { name: "maxScore", label: "Maks ball", type: "number" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  test: {
    key: "test",
    label: "Tests",
    labelUz: "Testlar",
    viewPage: "auto-tests",
    group: "testlar",
    filters: ["courseId", "type"],
    listFields: ["title", "type", "passingScore", "status"],
    fields: [
      { name: "title", label: "Nomi", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
      {
        name: "courseId",
        label: "Kurs",
        type: "relation",
        relation: "course",
      },
      {
        name: "type",
        label: "Turi",
        type: "select",
        options: [
          { value: "auto", label: "Avtomatik" },
          { value: "manual", label: "Qo‘lda" },
        ],
      },
      { name: "duration", label: "Vaqt (daqiqa)", type: "number" },
      { name: "passingScore", label: "O‘tish balli (%)", type: "number" },
      {
        name: "status",
        label: "Holat",
        type: "select",
        options: [
          { value: "active", label: "Faol" },
          { value: "draft", label: "Qoralama" },
          { value: "inactive", label: "Nofaol" },
        ],
      },
    ],
  },
  testQuestion: {
    key: "testQuestion",
    label: "Test Questions",
    labelUz: "Test savollari",
    viewPage: "course-tests",
    group: "testlar",
    filters: ["testId"],
    listFields: ["question", "testId", "order"],
    fields: [
      { name: "testId", label: "Test ID", type: "text", required: true },
      { name: "question", label: "Savol", type: "textarea", required: true },
      { name: "options", label: "Variantlar (JSON)", type: "textarea", required: true },
      { name: "correctAnswer", label: "To'g'ri javob", type: "text", required: true },
      { name: "order", label: "Tartib", type: "number" },
    ],
  },
  testResult: {
    key: "testResult",
    label: "Test Results",
    labelUz: "Test natijalari",
    viewPage: "test-results",
    group: "testlar",
    filters: ["userId", "testId"],
    listFields: ["userId", "testId", "score", "passed", "completedAt"],
    fields: [
      { name: "userId", label: "Foydalanuvchi ID", type: "text", required: true },
      { name: "testId", label: "Test ID", type: "text", required: true },
      { name: "score", label: "Ball", type: "number", required: true },
      { name: "passed", label: "O'tdi", type: "boolean" },
    ],
  },
  gradingRule: {
    key: "gradingRule",
    label: "Grading",
    labelUz: "Ball tizimi",
    viewPage: "grading",
    group: "testlar",
    listFields: ["name", "minScore", "maxScore", "gradeLabel"],
    fields: [
      { name: "name", label: "Nomi", type: "text", required: true },
      { name: "minScore", label: "Min ball", type: "number", required: true },
      { name: "maxScore", label: "Max ball", type: "number", required: true },
      { name: "gradeLabel", label: "Baho", type: "text", required: true },
    ],
  },
  subject: {
    key: "subject",
    label: "Subjects",
    labelUz: "Fanlar",
    viewPage: "subjects",
    group: "resurslar",
    listFields: ["name", "code", "status"],
    fields: [
      { name: "name", label: "Fan nomi", type: "text", required: true },
      { name: "code", label: "Kod", type: "text" },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  libraryResource: {
    key: "libraryResource",
    label: "Library",
    labelUz: "Kutubxona",
    viewPage: "library",
    group: "resurslar",
    filters: ["subjectId", "type"],
    listFields: ["title", "type", "status"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      {
        name: "type",
        label: "Turi",
        type: "select",
        options: [
          { value: "pdf", label: "PDF" },
          { value: "video", label: "Video" },
          { value: "audio", label: "Audio" },
          { value: "link", label: "Havola" },
        ],
      },
      { name: "url", label: "URL", type: "url" },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "subjectId", label: "Fan ID", type: "text" },
    ],
  },
  certificate: {
    key: "certificate",
    label: "Certificates",
    labelUz: "Sertifikatlar",
    viewPage: "cert-generate",
    group: "sertifikat",
    listFields: ["title", "code", "userId", "issuedAt"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      { name: "code", label: "Kod", type: "text", required: true },
      { name: "userId", label: "Foydalanuvchi ID", type: "text", required: true },
      { name: "courseId", label: "Kurs ID", type: "text" },
      { name: "pdfUrl", label: "PDF URL", type: "url" },
      { name: "linkedInUrl", label: "LinkedIn URL", type: "url" },
    ],
  },
  notification: {
    key: "notification",
    label: "Notifications",
    labelUz: "Bildirishnomalar",
    viewPage: "notif-admin",
    group: "bildirishnoma",
    filters: ["type"],
    listFields: ["title", "type", "status", "createdAt"],
    fields: [
      { name: "title", label: "Sarlavha", type: "text", required: true },
      { name: "body", label: "Matn", type: "textarea", required: true },
      {
        name: "type",
        label: "Turi",
        type: "select",
        options: [
          { value: "course", label: "Kurs" },
          { value: "resource", label: "Resurs" },
          { value: "test", label: "Test" },
          { value: "admin", label: "Admin" },
        ],
      },
      { name: "targetRole", label: "Maqsad rol", type: "text" },
    ],
  },
  chatRoom: {
    key: "chatRoom",
    label: "Chat Rooms",
    labelUz: "Chat guruhlari",
    viewPage: "chat-groups",
    group: "chat",
    listFields: ["name", "type", "status"],
    fields: [
      { name: "name", label: "Nomi", type: "text", required: true },
      { name: "type", label: "Turi", type: "text" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  chatMessage: {
    key: "chatMessage",
    label: "Chat Messages",
    labelUz: "Chat xabarlar",
    viewPage: "chat-simple",
    group: "chat",
    filters: ["roomId", "type"],
    listFields: ["message", "type", "createdAt"],
    fields: [
      { name: "message", label: "Xabar", type: "textarea", required: true },
      { name: "type", label: "Turi", type: "text" },
      { name: "roomId", label: "Xona ID", type: "text" },
      { name: "userId", label: "Foydalanuvchi ID", type: "text" },
    ],
  },
  forumTopic: {
    key: "forumTopic",
    label: "Forum Topics",
    labelUz: "Forum mavzulari",
    viewPage: "forum",
    group: "faollik",
    listFields: ["title", "status", "createdAt"],
    fields: [
      { name: "title", label: "Mavzu", type: "text", required: true },
      { name: "content", label: "Matn", type: "textarea", required: true },
      { name: "authorId", label: "Muallif ID", type: "text" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  forumPost: {
    key: "forumPost",
    label: "Forum Posts",
    labelUz: "Forum javoblari",
    viewPage: "forum",
    group: "faollik",
    filters: ["topicId"],
    listFields: ["content", "topicId", "createdAt"],
    fields: [
      { name: "topicId", label: "Mavzu ID", type: "text", required: true },
      { name: "content", label: "Javob", type: "textarea", required: true },
      { name: "authorId", label: "Muallif ID", type: "text" },
    ],
  },
  gamificationBadge: {
    key: "gamificationBadge",
    label: "Badges",
    labelUz: "Gamifikatsiya",
    viewPage: "gamification",
    group: "faollik",
    listFields: ["name", "points", "status"],
    fields: [
      { name: "name", label: "Nomi", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "points", label: "Ball", type: "number" },
      { name: "icon", label: "Icon", type: "text" },
    ],
  },
  rolePermission: {
    key: "rolePermission",
    label: "Permissions",
    labelUz: "Rollar va huquqlar",
    viewPage: "roles",
    group: "tizim",
    listFields: ["role", "permission", "description"],
    fields: [
      { name: "role", label: "Rol", type: "text", required: true },
      { name: "permission", label: "Huquq", type: "text", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
    ],
  },
  systemLog: {
    key: "systemLog",
    label: "Logs",
    labelUz: "Tizim loglari",
    viewPage: "logs",
    group: "tizim",
    listFields: ["level", "message", "source", "createdAt"],
    fields: [
      { name: "level", label: "Daraja", type: "text", required: true },
      { name: "message", label: "Xabar", type: "textarea", required: true },
      { name: "source", label: "Manba", type: "text" },
    ],
  },
  backupRecord: {
    key: "backupRecord",
    label: "Backups",
    labelUz: "Zaxira nusxalar",
    viewPage: "backup",
    group: "tizim",
    listFields: ["filename", "size", "status", "createdAt"],
    fields: [
      { name: "filename", label: "Fayl nomi", type: "text", required: true },
      { name: "size", label: "Hajm (bayt)", type: "number" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  appSetting: {
    key: "appSetting",
    label: "Settings",
    labelUz: "Sozlamalar",
    viewPage: "settings",
    group: "tizim",
    filters: ["category"],
    listFields: ["key", "category", "value"],
    fields: [
      { name: "key", label: "Kalit", type: "text", required: true },
      { name: "value", label: "Qiymat", type: "textarea", required: true },
      { name: "category", label: "Kategoriya", type: "text" },
    ],
  },
  activityLog: {
    key: "activityLog",
    label: "Activity",
    labelUz: "O'quv faoliyati",
    viewPage: "personal-activity",
    group: "hisobot",
    filters: ["userId"],
    listFields: ["action", "entityType", "userId", "createdAt"],
    fields: [
      { name: "action", label: "Harakat", type: "text", required: true },
      { name: "entityType", label: "Ob'ekt turi", type: "text" },
      { name: "entityId", label: "Ob'ekt ID", type: "text" },
      { name: "userId", label: "Foydalanuvchi ID", type: "text" },
      { name: "details", label: "Tafsilot", type: "textarea" },
    ],
  },
};

export const ENTITY_KEYS = Object.keys(ENTITY_REGISTRY);

export function resolveEntity(key: string): EntityMeta | null {
  return ENTITY_REGISTRY[key] || null;
}
