import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with default users...');

  const password = await bcrypt.hash('password123', 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@acet.edu' },
    update: {},
    create: {
      email: 'admin@acet.edu',
      password,
      role: 'ADMIN',
      firstName: 'College',
      lastName: 'Admin',
    },
  });

  // 2. Create Student
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@acet.edu' },
    update: {},
    create: {
      email: 'student@acet.edu',
      password,
      role: 'STUDENT',
      firstName: 'John',
      lastName: 'Doe',
      studentProfile: {
        create: {
          rollNumber: 'CS2023001',
          department: 'Computer Science',
          year: 3,
          section: 'A',
        }
      }
    },
  });

  // 3. Create Teacher
  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher@acet.edu' },
    update: {},
    create: {
      email: 'teacher@acet.edu',
      password,
      role: 'TEACHER',
      firstName: 'Jane',
      lastName: 'Smith',
      teacherProfile: {
        create: {
          department: 'Computer Science',
          designation: 'Associate Professor',
        }
      }
    },
  });

  // 4. Create Parent
  const parentUser = await prisma.user.upsert({
    where: { email: 'parent@acet.edu' },
    update: {},
    create: {
      email: 'parent@acet.edu',
      password,
      role: 'PARENT',
      firstName: 'Robert',
      lastName: 'Doe',
      parentProfile: {
        create: {}
      }
    },
  });

  console.log('✅ Default users created!');
  console.log('-------------------------');
  console.log('Logins (Password for all is: password123)');
  console.log('Admin: admin@acet.edu');
  console.log('Student: student@acet.edu');
  console.log('Teacher: teacher@acet.edu');
  console.log('Parent: parent@acet.edu');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
