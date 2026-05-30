import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const teacherPassword = await bcrypt.hash("Teacher123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@online.edu.uz" },
    update: {},
    create: {
      fullName: "Platforma Administratori",
      email: "admin@online.edu.uz",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: "teacher@online.edu.uz" },
    update: {},
    create: {
      fullName: "O‘qituvchi Namuna",
      email: "teacher@online.edu.uz",
      password: teacherPassword,
      role: "TEACHER",
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@online.edu.uz" },
    update: {},
    create: {
      fullName: "Talaba Namuna",
      email: "student@online.edu.uz",
      password: await bcrypt.hash("Student123!", 10),
      role: "STUDENT",
    },
  });

  async function ensureCourse(data: {
    title: string;
    description: string;
    price: number;
    category: string;
    teacher: string;
    teacherId: string;
    status: string;
    level: string;
  }) {
    const existing = await prisma.course.findFirst({
      where: { title: data.title },
    });
    if (existing) {
      return prisma.course.update({
        where: { id: existing.id },
        data: {
          ...data,
          teacherId: data.teacherId,
        },
      });
    }

    return prisma.course.create({ data });
  }

  const frontCourse = await ensureCourse({
    title: "Web dasturlash asoslari",
    description: "HTML, CSS, JavaScript va responsive frontend",
    price: 299000,
    category: "Frontend",
    teacher: teacher.fullName,
    teacherId: teacher.id,
    status: "active",
    level: "beginner",
  });

  const backendCourse = await ensureCourse({
    title: "Node.js Backend",
    description: "Express, Prisma, REST API va autentifikatsiya",
    price: 399000,
    category: "Backend",
    teacher: teacher.fullName,
    teacherId: teacher.id,
    status: "active",
    level: "intermediate",
  });

  const databaseCourse = await ensureCourse({
    title: "Ma'lumotlar bazasi va Prisma",
    description: "SQL, SQLite, Prisma schema va relation dizayni",
    price: 349000,
    category: "Database",
    teacher: teacher.fullName,
    teacherId: teacher.id,
    status: "active",
    level: "intermediate",
  });

  if ((await prisma.news.count()) === 0) {
    await prisma.news.createMany({
      data: [
        {
          title: "Tizim 1.5.0 versiyaga yangilandi",
          summary: "Yangi boshqarish paneli qo‘shildi",
          content: "Online ta'lim platformasi to‘liq CMS bilan yangilandi.",
          status: "published",
          publishedAt: new Date(),
        },
        {
          title: "Yangi kurslar qo‘shildi",
          summary: "IT yo‘nalishi kengaytirildi",
          content: "Backend va frontend kurslari mavjud.",
          status: "published",
          publishedAt: new Date(),
        },
      ],
    });
  }

  if ((await prisma.siteOverview.count()) === 0) {
    await prisma.siteOverview.createMany({
      data: [
        {
          section: "mission",
          title: "Missiyamiz",
          content: "OTMlar uchun zamonaviy onlayn ta'lim",
          icon: "🎯",
          order: 1,
        },
        {
          section: "vision",
          title: "Maqsadimiz",
          content: "Ta'limni raqamlashtirish va monitoring",
          icon: "🚀",
          order: 2,
        },
      ],
    });
  }

  if ((await prisma.quickMenuItem.count()) === 0) {
    await prisma.quickMenuItem.createMany({
      data: [
        { label: "Kurslar", icon: "📚", url: "#courses-list", order: 1 },
        { label: "Testlar", icon: "📝", url: "#auto-tests", order: 2 },
        { label: "Kutubxona", icon: "📖", url: "#library", order: 3 },
      ],
    });
  }

  await prisma.material.upsert({
    where: { id: "seed-html-guide" },
    update: {},
    create: {
      id: "seed-html-guide",
      title: "HTML qo‘llanma",
      type: "document",
      url: "/uploads/demo/html-guide.pdf",
      courseId: frontCourse.id,
    },
  });
  await prisma.material.upsert({
    where: { id: "seed-js-intro" },
    update: {},
    create: {
      id: "seed-js-intro",
      title: "JavaScript kirish",
      type: "video",
      url: "https://example.com/js-intro.mp4",
      duration: 45,
      courseId: frontCourse.id,
    },
  });
  await prisma.material.upsert({
    where: { id: "seed-css-audio" },
    update: {},
    create: {
      id: "seed-css-audio",
      title: "CSS audio dars",
      type: "audio",
      url: "https://example.com/css-audio.mp3",
      duration: 20,
      courseId: frontCourse.id,
    },
  });
  await prisma.material.upsert({
    where: { id: "seed-node-doc" },
    update: {},
    create: {
      id: "seed-node-doc",
      title: "Backend REST API qo‘llanma",
      type: "document",
      url: "/uploads/demo/node-api.pdf",
      courseId: backendCourse.id,
    },
  });
  await prisma.material.upsert({
    where: { id: "seed-prisma-doc" },
    update: {},
    create: {
      id: "seed-prisma-doc",
      title: "Prisma schema shabloni",
      type: "document",
      url: "/uploads/demo/prisma-schema.pdf",
      courseId: databaseCourse.id,
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-front-task" },
    update: {},
    create: {
      id: "seed-front-task",
      title: "Landing sahifa yasang",
      description: "HTML va CSS bilan oddiy landing page yarating",
      courseId: frontCourse.id,
      maxScore: 100,
    },
  });
  await prisma.task.upsert({
    where: { id: "seed-back-task" },
    update: {},
    create: {
      id: "seed-back-task",
      title: "REST endpoint yarating",
      description: "Node.js va Express bilan API yozing",
      courseId: backendCourse.id,
      maxScore: 100,
    },
  });

  let test = await prisma.test.findFirst({
    where: { title: "HTML asoslari testi" },
  });
  if (!test) {
    test = await prisma.test.create({
      data: {
        title: "HTML asoslari testi",
        type: "auto",
        passingScore: 60,
        courseId: frontCourse.id,
      },
    });
  }

  if ((await prisma.testQuestion.count()) === 0 && test) {
    await prisma.testQuestion.create({
      data: {
        testId: test.id,
        question: "HTML nima?",
        options: JSON.stringify(["Til", "Dasturlash tili", "Markup til", "DB"]),
        correctAnswer: "Markup til",
        order: 1,
      },
    });
  }

  if ((await prisma.gradingRule.count()) === 0) {
    await prisma.gradingRule.createMany({
      data: [
        { name: "A'lo", minScore: 90, maxScore: 100, gradeLabel: "A" },
        { name: "Yaxshi", minScore: 70, maxScore: 89, gradeLabel: "B" },
        { name: "Qoniqarli", minScore: 60, maxScore: 69, gradeLabel: "C" },
      ],
    });
  }

  if ((await prisma.subject.count()) === 0) {
    const subj = await prisma.subject.create({
      data: { name: "Dasturlash", code: "IT-101", description: "IT fanlari" },
    });
    await prisma.libraryResource.createMany({
      data: [
        {
          title: "MDN Web Docs",
          type: "link",
          url: "https://developer.mozilla.org",
          description: "Rasmiy hujjatlar",
          subjectId: subj.id,
        },
        {
          title: "JavaScript PDF",
          type: "pdf",
          url: "/uploads/demo/js.pdf",
          description: "Qo‘llanma",
        },
      ],
    });
  }

  if ((await prisma.certificate.count()) === 0) {
    await prisma.certificate.create({
      data: {
        title: "Web dasturlash sertifikati",
        code: "CERT-2026-001",
        userId: student.id,
        courseId: frontCourse.id,
        pdfUrl: "/uploads/demo/cert.pdf",
      },
    });
  }

  if ((await prisma.notification.count()) === 0) {
    await prisma.notification.createMany({
      data: [
        { title: "Yangi kurs", body: "Node.js kursi ochildi", type: "course" },
        { title: "Resurs yangilandi", body: "Kutubxona to‘ldirildi", type: "resource" },
        { title: "Test natijasi", body: "Test yakunlandi", type: "test" },
        { title: "Admin e’loni", body: "Tizim yangilandi", type: "admin" },
      ],
    });
  }

  const room =
    (await prisma.chatRoom.findFirst()) ||
    (await prisma.chatRoom.create({ data: { name: "Umumiy guruh", type: "group" } }));

  if ((await prisma.chatMessage.count()) === 0) {
    await prisma.chatMessage.createMany({
      data: [
        { message: "Assalomu alaykum!", type: "simple", userId: student.id },
        { message: "Guruhga xush kelibsiz", type: "group", roomId: room.id, userId: teacher.id },
        { message: "Qanday yordam bera olaman?", type: "ai" },
      ],
    });
  }

  if ((await prisma.forumTopic.count()) === 0) {
    const topic = await prisma.forumTopic.create({
      data: {
        title: "Platforma haqida savollar",
        content: "Tizimdan qanday foydalaniladi?",
        authorId: student.id,
      },
    });
    await prisma.forumPost.create({
      data: {
        topicId: topic.id,
        content: "Admin panel orqali boshqaring",
        authorId: admin.id,
      },
    });
  }

  if ((await prisma.gamificationBadge.count()) === 0) {
    const badge = await prisma.gamificationBadge.create({
      data: { name: "Birinchi kurs", points: 50, icon: "🏆" },
    });
    await prisma.userBadge.create({
      data: { userId: student.id, badgeId: badge.id },
    });
  }

  if ((await prisma.rolePermission.count()) === 0) {
    await prisma.rolePermission.createMany({
      data: [
        { role: "ADMIN", permission: "cms.write", description: "Barcha ma'lumotlarni boshqarish" },
        { role: "TEACHER", permission: "cms.write", description: "Kurs va test boshqaruvi" },
        { role: "STUDENT", permission: "cms.read", description: "Faqat ko‘rish" },
      ],
    });
  }

  if ((await prisma.systemLog.count()) === 0) {
    await prisma.systemLog.createMany({
      data: [
        { level: "info", message: "Server ishga tushdi", source: "system" },
        { level: "info", message: "Migratsiya muvaffaqiyatli", source: "prisma" },
      ],
    });
  }

  if ((await prisma.appSetting.count()) === 0) {
    await prisma.appSetting.createMany({
      data: [
        { key: "site_name", value: "Online Ta'lim.Edu.uz", category: "general" },
        { key: "maintenance_mode", value: "false", category: "security" },
        { key: "max_upload_mb", value: "25", category: "security" },
      ],
    });
  }

  if ((await prisma.backupRecord.count()) === 0) {
    await prisma.backupRecord.create({
      data: { filename: "backup-2026-05-20.db", size: 102400, status: "completed" },
    });
  }

  if ((await prisma.activityLog.count()) === 0) {
    await prisma.activityLog.createMany({
      data: [
        { userId: student.id, action: "Kursga yozildi", entityType: "course" },
        { userId: student.id, action: "Test topshirdi", entityType: "test", details: "Ball: 85" },
      ],
    });
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: student.id, courseId: frontCourse.id } },
    update: {},
    create: { userId: student.id, courseId: frontCourse.id },
  });
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: student.id, courseId: backendCourse.id } },
    update: {},
    create: { userId: student.id, courseId: backendCourse.id },
  });

  if (test && (await prisma.testResult.count()) === 0) {
    await prisma.testResult.create({
      data: { userId: student.id, testId: test.id, score: 85, passed: true },
    });
  }

  console.log("✅ To‘liq seed yakunlandi");
  console.log("   Admin: admin@online.edu.uz / Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
