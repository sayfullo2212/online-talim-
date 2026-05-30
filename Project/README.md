# Online Ta'lim Platformasi

Bu loyiha uch rolga asoslangan onlayn ta'lim platformasi:

- `ADMIN` - foydalanuvchilar, ruxsatlar, tizim sozlamalari va barcha kontentni boshqaradi
- `TEACHER` - kurs qo'shadi, material yuklaydi, o'z kursidagi talabalarga qaraydi
- `STUDENT` - kurslarni ko'radi, yoziladi va o'qishni boshlaydi

Arxitektura hujjati: [ARCHITECTURE.md](./ARCHITECTURE.md)

## Texnologiyalar

| Qism | Stack |
|------|-------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express 5, TypeScript |
| DB | SQLite + Prisma ORM |
| Auth | JWT |

## Ishlash modeli

| Qatlam | Vazifa |
|--------|--------|
| Ochiq portal | Kurslar, yangiliklar, statistikani ko'rish |
| Boshqaruv paneli | Admin va teacher uchun CRUD |
| API | Auth, course, material, stats, CMS, user management |

## Kirish nuqtalari

| Rol | Manzil |
|-----|--------|
| Kirish tanlash | http://localhost:5000/admin/login.html |
| Student portal | http://localhost:5000/admin/index.html |
| Staff panel | http://localhost:5000/admin/manage/ |
| Health check | http://localhost:5000/api/health |

## Demo hisoblar

| Rol | Email | Parol |
|-----|-------|-------|
| Admin | admin@online.edu.uz | Admin123! |
| Teacher | teacher@online.edu.uz | Teacher123! |
| Student | student@online.edu.uz | Student123! |

## Tez ishga tushirish

1. Muhit o'zgaruvchilarini sozlang (backend/.env faylini yarating):
```bash
cd Project/backend/
cp .env.example .env
```

2. Paketlarni o'rnating va ma'lumotlar bazasini tayyorlang:
```bash
npm install
npx prisma generate
npm run db:migrate -- --name init_platform
npm run db:seed
```

3. Dasturni ishga tushiring:
```bash
npm run dev
```

Production uchun:
```bash
cd backend
npm install
npx prisma generate
npm run build
npm start
```

## API qisqacha xaritasi

| Method | URL | Maqsad |
|--------|-----|--------|
| POST | `/api/auth/login` | Rolga qarab kirish |
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| GET | `/api/auth/me` | Joriy foydalanuvchi |
| GET | `/api/public/courses` | Ochiq kurslar katalogi |
| GET | `/api/public/courses/:id` | Kurs tafsiloti |
| GET | `/api/courses/my` | Mening kurslarim |
| POST | `/api/courses/:id/enroll` | Kursga yozilish |
| GET/POST/PUT/DELETE | `/api/courses` | Kurslarni boshqarish |
| GET | `/api/courses/:id/students` | Kurs talabalari |
| GET/POST/PUT/DELETE | `/api/cms/*` | CMS modullar |
| GET/PATCH/DELETE | `/api/users` | Foydalanuvchilar (ADMIN) |

