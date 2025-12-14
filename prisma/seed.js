const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.taskLabel.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.label.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const now = new Date();

  const adminPassword = "Admin123!@";
  const userPassword = "Password123!";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  const userPasswordHash = await bcrypt.hash(userPassword, 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@test.com",
      name: "Admin User",
      password: adminPasswordHash,
      role: "ADMIN",
      createdAt: now,
      updatedAt: now,
    },
  });

  const users = await prisma.user.createMany({
    data: [
      { email: "user1@test.com", name: "User One", password: userPasswordHash, role: "USER", createdAt: now, updatedAt: now },
      { email: "user2@test.com", name: "User Two", password: userPasswordHash, role: "USER", createdAt: now, updatedAt: now },
      { email: "user3@test.com", name: "User Three", password: userPasswordHash, role: "USER", createdAt: now, updatedAt: now },
      { email: "user4@test.com", name: "User Four", password: userPasswordHash, role: "USER", createdAt: now, updatedAt: now },
    ],
  });

  const allUsers = await prisma.user.findMany({ where: { role: "USER" } });

  console.log(`✅ Created admin + ${allUsers.length} users`);

  const labelNames = ["backend", "frontend", "bug", "feature", "urgent"];

  await prisma.label.createMany({
    data: labelNames.map((name) => ({ name, createdAt: now, updatedAt: now })),
  });

  const labels = await prisma.label.findMany({
    orderBy: { id: "asc" },
  });

  console.log(`✅ Created ${labels.length} labels`);

  const projectsData = [
    {
      name: "Final Project Backend",
      description: "Task Management API",
      ownerId: allUsers[0].id,
      createdAt: now,
      updatedAt: now,
    },
    {
      name: "Personal Tasks",
      description: "Daily todos and routines",
      ownerId: allUsers[0].id,
      createdAt: now,
      updatedAt: now,
    },
    {
      name: "Team Website",
      description: "Website redesign sprint",
      ownerId: allUsers[1].id,
      createdAt: now,
      updatedAt: now,
    },
    {
      name: "Bug Bash",
      description: "Fixing critical bugs",
      ownerId: allUsers[2].id,
      createdAt: now,
      updatedAt: now,
    },
    {
      name: "Learning Plan",
      description: "Study roadmap",
      ownerId: allUsers[3].id,
      createdAt: now,
      updatedAt: now,
    },
  ];

  await prisma.project.createMany({ data: projectsData });

  const projects = await prisma.project.findMany({
    orderBy: { id: "asc" },
  });

  console.log(`✅ Created ${projects.length} projects`);

  const statuses = ["TODO", "IN_PROGRESS", "DONE"];

  const tasksToCreate = [];

  for (const project of projects) {
    for (let i = 1; i <= 3; i += 1) {
      tasksToCreate.push({
        title: `${project.name} - Task ${i}`,
        description: `Auto-seeded task ${i} for project '${project.name}'`,
        status: statuses[(i - 1) % statuses.length],
        projectId: project.id,
        ownerId: project.ownerId,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  await prisma.task.createMany({ data: tasksToCreate });

  const tasks = await prisma.task.findMany({
    include: { project: true },
    orderBy: { id: "asc" },
  });

  console.log(`✅ Created ${tasks.length} tasks`);

  const taskLabels = [];
  for (const task of tasks) {
    const labelA = labels[task.id % labels.length];
    const labelB = labels[(task.id + 2) % labels.length];

    taskLabels.push({ taskId: task.id, labelId: labelA.id });

    if (task.id % 2 === 0) {
      taskLabels.push({ taskId: task.id, labelId: labelB.id });
    }
  }

  await prisma.taskLabel.createMany({ data: taskLabels });

  console.log(`✅ Attached ${taskLabels.length} task-label relations`);

  console.log("\n================= TEST CREDENTIALS =================");
  console.log(`Admin  : admin@test.com / ${adminPassword}`);
  console.log(`User   : user1@test.com / ${userPassword}`);
  console.log(`User   : user2@test.com / ${userPassword}`);
  console.log(`User   : user3@test.com / ${userPassword}`);
  console.log(`User   : user4@test.com / ${userPassword}`);
  console.log("====================================================\n");

  console.log("✅ Seeding completed.");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
