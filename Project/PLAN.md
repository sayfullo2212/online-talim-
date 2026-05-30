# Online Ta'lim Platformasi - rivojlanish rejasi

## Maqsad

Platformani uch rol atrofida barqaror ishlaydigan tizimga aylantirish:

- `ADMIN` - tizimni boshqaradi
- `TEACHER` - kurs yaratadi va boshqaradi
- `STUDENT` - kurs tanlaydi, yoziladi va o'qiydi

## Asosiy oqimlar

| Rol | Asosiy amal | API |
|-----|-------------|-----|
| Admin | foydalanuvchi, rol, CMS, sozlamalar | `/api/users`, `/api/cms/*` |
| Teacher | kurs qo'shish, material, talabalar | `/api/courses`, `/api/materials` |
| Student | kurs ko'rish, yozilish, dars o'qish | `/api/public/courses`, `/api/courses/my`, `/api/courses/:id/enroll` |

## Domen qatlamlari

1. Auth va role guard
2. Course va enrollment
3. Material, task, test
4. CMS va public portal
5. Admin dashboard va reporting

## Arxitektura tamoyillari

- Rolga qarab ruxsat berish
- Teacher faqat o'z kursini boshqaradi
- Student faqat faol kurslarga yozila oladi
- Ochiq portal read-only bo'ladi
- Admin hamma narsani ko'radi, lekin imkon qadar alohida guard orqali

## Qisqa roadmap

| Bosqich | Natija |
|---------|--------|
| 1 | Auth, role guard, kurs/enrollment oqimi to'liq ishlaydi |
| 2 | Teacher dashboard va student dashboard aniq ajratiladi |
| 3 | Material, test va topshiriqlar uchun real CRUD kengaytiriladi |
| 4 | Sertifikat, chat, forum va analytics modullari chuqurlashtiriladi |

## Eslatma

Hozirgi repo allaqachon asosiy arxitekturani qamrab olgan. Bu plan uni tartibga soladi va kelgusidagi o'sishni aniq yo'naltiradi.
