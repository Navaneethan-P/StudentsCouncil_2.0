import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Adhi College ERP database...');

  const password = await bcrypt.hash('password123', 10);

  // 1. Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin.navaneethan@adhi.edu.in' },
    update: {},
    create: {
      email: 'admin.navaneethan@adhi.edu.in',
      password,
      role: 'ADMIN',
      firstName: 'Navaneethan',
      lastName: 'P',
    },
  });

  // 2. Student (Navaneethan P - IT, 3rd year)
  const studentUser = await prisma.user.upsert({
    where: { email: 'navaneethan.it@adhi.edu.in' },
    update: {},
    create: {
      email: 'navaneethan.it@adhi.edu.in',
      password,
      role: 'STUDENT',
      firstName: 'Navaneethan',
      lastName: 'P',
      studentProfile: {
        create: {
          rollNumber: 'IT2023001',
          department: 'IT',
          year: 3,
          section: 'A',
        }
      }
    },
    include: { studentProfile: true }
  });

  // 3. Parent (Prakash)
  const parentUser = await prisma.user.upsert({
    where: { email: 'prakash.parent@adhi.edu.in' },
    update: {},
    create: {
      email: 'prakash.parent@adhi.edu.in',
      password,
      role: 'PARENT',
      firstName: 'Prakash',
      lastName: '',
      parentProfile: {
        create: {
          children: {
            connect: [{ id: studentUser.studentProfile!.id }]
          }
        }
      }
    },
  });

  // 4. HOD (Banupriya - IT)
  const hodUser = await prisma.user.upsert({
    where: { email: 'banupriya.hod@adhi.edu.in' },
    update: {},
    create: {
      email: 'banupriya.hod@adhi.edu.in',
      password,
      role: 'HOD',
      firstName: 'Banupriya',
      lastName: '',
      hodProfile: {
        create: {
          department: 'IT',
        }
      }
    },
  });

  // 5. Teacher (Vinoth - Cybersecurity)
  const teacherUser = await prisma.user.upsert({
    where: { email: 'vinoth.cyber@adhi.edu.in' },
    update: {},
    create: {
      email: 'vinoth.cyber@adhi.edu.in',
      password,
      role: 'TEACHER',
      firstName: 'Vinoth',
      lastName: '',
      teacherProfile: {
        create: {
          department: 'Cybersecurity',
          designation: 'Assistant Professor',
        }
      }
    },
  });

  // 6. Canteen (Kathir)
  const canteenUser = await prisma.user.upsert({
    where: { email: 'kathir.canteen@adhi.edu.in' },
    update: {},
    create: {
      email: 'kathir.canteen@adhi.edu.in',
      password,
      role: 'CANTEEN',
      firstName: 'Kathir',
      lastName: '',
      canteenProfile: {
        create: {
          isOpen: true,
        }
      }
    },
  });

  console.log('✅ Default users created!');
  console.log('-------------------------');
  console.log('Logins (Password for all is: password123)');
  console.log('Admin: admin.navaneethan@adhi.edu.in');
  console.log('Student: navaneethan.it@adhi.edu.in');
  console.log('Parent: prakash.parent@adhi.edu.in');
  console.log('HOD: banupriya.hod@adhi.edu.in');
  console.log('Teacher: vinoth.cyber@adhi.edu.in');
  console.log('Canteen: kathir.canteen@adhi.edu.in');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
