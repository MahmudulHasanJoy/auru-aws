import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const hash = bcrypt.hashSync('1234', 10);

await prisma.admin.upsert({ where: { username: 'admin' }, update: {}, create: { username: 'admin', passwordHash: hash } });

// Starter data is added only once, so the admin's later changes are never overwritten.
if ((await prisma.docType.count()) === 0) {
  const types = [['BRC', 'Birth Certificate (BRC)', 'BRTA'], ['NID', 'National ID (NID)', 'National ID Wing'],
    ['EPP', 'e-Passport', 'Passport Office'], ['DL', 'Driving License', 'Driving License Office']];
  for (const [code, name, office] of types) {
    const t = await prisma.docType.create({ data: { code, name } });
    await prisma.authority.create({ data: { code, name: office, passwordHash: hash, docTypeId: t.id } });
  }
}
console.log('Seed complete');
await prisma.$disconnect();
