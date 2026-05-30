# Xavfsizlik siyosati

## Ikki qavatli arxitektura

| Panel | URL | Kirish | API |
|-------|-----|--------|-----|
| **Ochiq sayt (ko'rish)** | `/admin/index.html` | Shart emas | `/api/public/*` |
| **Boshqarish** | `/admin/manage/` | ADMIN / TEACHER | `/api/cms/*`, `/api/users`, ... |

## Parol talablari

- Kamida 8 belgi
- Katta va kichik harf
- Raqam va maxsus belgi
- bcrypt (12 round)

## Himoya choralari

- Login rate limit: 10 urinish / 15 daqiqa
- 5 muvaffaqiyatsiz urinish → 30 daqiqaga blok
- JWT muddati (boshqarish): 8 soat
- `sessionStorage` da admin token (localStorage emas)
- CMS va stats faqat autentifikatsiyadan keyin
- Talaba/student boshqarish paneliga kira olmaydi
- Ochiq API faqat nashr qilingan/faol ma'lumotlar

## Production

`.env` da `JWT_SECRET` kamida 32 belgi bo‘lishi shart.
