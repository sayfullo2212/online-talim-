# Online Ta'lim Platformasi Arxitekturasi

## 1. Maqsad

Tizim uch rolga xizmat qiladi:

- `ADMIN` - butun platformani boshqaradi
- `TEACHER` - kurs yaratadi, material yuklaydi, o'z kursidagi talabalarni ko'radi
- `STUDENT` - kurslarni ko'radi, yoziladi va o'qishni boshlaydi

## 2. Yuqori darajadagi sxema

```mermaid
flowchart LR
  U[Browser] --> P[Student portal /admin/index.html]
  U --> M[Staff panel /admin/manage/]
  P --> A[Express API]
  M --> A
  A --> S[Service layer]
  S --> R[Prisma ORM]
  R --> D[(SQLite)]
```

## 3. Frontend qatlamlari

### 3.1 Student portal

`/admin/index.html` hozircha student portal vazifasini bajaradi.

Bu qatlam:

- kurslar katalogini ko'rsatadi
- kurs tafsilotlarini ochadi
- `Kursga yozilish` amalini beradi
- foydalanuvchining yozilgan kurslarini ko'rsatadi

### 3.2 Staff panel

`/admin/manage/` staff console hisoblanadi.

Bu qatlam:

- admin va teacher loginini qabul qiladi
- rolega qarab dashboard ochadi
- CRUD operatsiyalarni CMS orqali bajaradi
- teacher uchun o'z kurslari va talabalari ko'rinadi

## 4. Backend qatlamlari

### 4.1 Auth

`/api/auth/*`

- login
- register
- me
- change-password

JWT token ichida:

- `id`
- `role`
- `email`
- `fullName`
- `scope`

### 4.2 Course domain

`/api/courses/*`

Asosiy biznes qoidalar:

- teacher kurs yaratishi mumkin
- teacher faqat o'z kursini tahrirlaydi
- student faol kursga yoziladi
- admin barcha kurslarga kiradi

### 4.3 Public domain

`/api/public/*`

Ochiq ko'rinish uchun:

- stats
- courses
- course detail
- CMS read-only listlar

### 4.4 CMS domain

`/api/cms/*`

Admin boshqaruvini umumiy registry orqali beradi:

- news
- site overview
- quick menu
- materials
- tasks
- tests
- certificates
- notifications
- logs
- settings

## 5. Ma'lumot modeli

### Asosiy bog'lanishlar

- `User`
  - `Course` ni teacher sifatida boshqaradi
  - `Enrollment` orqali student sifatida kursga ulanadi
- `Course`
  - `Material`
  - `Task`
  - `Test`
  - `Certificate`
- `Test`
  - `TestQuestion`
  - `TestResult`

### Qo'shimcha domenlar

- `RolePermission`
- `ActivityLog`
- `ChatRoom`, `ChatMessage`
- `ForumTopic`, `ForumPost`
- `Notification`
- `GamificationBadge`, `UserBadge`
- `AppSetting`, `SystemLog`, `BackupRecord`

## 6. Ruxsat modeli

| Amal | Admin | Teacher | Student |
|------|-------|---------|---------|
| Foydalanuvchi boshqaruvi | Ha | Yo'q | Yo'q |
| Kurs yaratish | Ha | Ha | Yo'q |
| Kurs tahriri | Ha | O'z kursi | Yo'q |
| Kursga yozilish | Ha | Yo'q | Ha |
| Talabalarni ko'rish | Ha | O'z kursi | Yo'q |
| CMS CRUD | Ha | Qisman | Yo'q |

## 7. Tavsiya etilgan qat'iy qoidalar

1. Frontend faqat API orqali ma'lumot oladi.
2. Teacher kurs owner bo'lmasa, tahrirlash va talaba ro'yxatini ko'rish huquqi bo'lmaydi.
3. Student enrollment faqat `active` kursga ruxsat etiladi.
4. Admin panel uchun `sessionStorage`, student portal uchun `localStorage` ishlatiladi.
5. Barcha write amallar server tomonda validatsiya qilinadi.

## 8. Kelajak kengayishi

Bu skelet quyidagilarga tayyor:

- video lesson progress tracking
- quiz engine
- assignment submission
- certificate generation
- analytics dashboard
- real-time chat

## 9. Xulosa

Mavjud repo arxitekturasining yadrosi to'g'ri tanlangan:

- auth bor
- role based access bor
- course/enrollment modeli bor
- student va teacher dashboardlari bor
- admin CMS bor

Shuning uchun keyingi ish yangi tizim yozish emas, balki shu qatlamlarni tartibli saqlash va rol chegaralarini qat'iylashtirishdir.
