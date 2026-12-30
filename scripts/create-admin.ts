import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password || password.length < 12) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) before running admin:create.");
  }

  const passwordHash = await hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", isActive: true, failedLoginAttempts: 0, lockedUntil: null },
    create: { name, email, passwordHash, role: "ADMIN", isActive: true },
  });
  process.stdout.write(`Admin account ready for ${email}. Password was not printed.\n`);
}

main().catch(() => {
  process.stderr.write("Could not create the admin account. Check database and environment configuration.\n");
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
