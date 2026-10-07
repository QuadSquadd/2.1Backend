import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose, { Types } from 'mongoose';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/Database/Prisma/Generated/client.js';
import {
  Literature,
  LiteratureSchema,
} from '../../src/Modules/Literature/Models/Literature.schema.js';
import {
  ReadingList,
  ReadingListSchema,
} from '../../src/Modules/ReadingList/Models/ReadingList.schema.js';
import {
  ReadingProfile,
  ReadingProfileSchema,
} from '../../src/Modules/ReadingProfile/Models/ReadingProfile.schema.js';

const tc06 = {
  username: 'tc06.student',
  password: 'Tc06TestPass!',
  studentName: 'TC-06 Teststudent',
  catalogLiteratureId: new Types.ObjectId('000000000000000000000061'),
  catalogLiteratureTitle: 'TC-06: catalogustitel',
};
const tc07 = {
  username: 'tc07.student',
  password: 'Tc07TestPass!',
  studentName: 'TC-07 Teststudent',
  literatureId: new Types.ObjectId('000000000000000000000007'),
  literatureTitle: 'TC-07: testboek voor leesstatus',
};
function requireTestDatabaseUrl(
  variable: string,
  expectedDatabase: string,
): string {
  const value = process.env[variable];
  if (!value) {
    throw new Error(
      `${variable} is required; refusing to use a development database`,
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variable} must be a valid database URL`);
  }

  const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (database !== expectedDatabase) {
    throw new Error(
      `${variable} must point to the ${expectedDatabase} test database`,
    );
  }

  return value;
}

const postgresUrl = requireTestDatabaseUrl(
  'E2E_POST_DATABASE_URL',
  'TestPostLu1',
);
const mongoUrl = requireTestDatabaseUrl(
  'E2E_MONGO_DATABASE_URL',
  'TestMongoLu1',
);

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: postgresUrl }),
});

async function seedPostgresStudent(
  username: string,
  password: string,
  studentName: string,
): Promise<string> {
  const passwordHash = await bcrypt.hash(password, 12);

  return prisma.$transaction(async (transaction) => {
    const user = await transaction.user.upsert({
      where: { username },
      create: {
        username,
        passwordHash,
        role: 'STUDENT',
      },
      update: {
        passwordHash,
        role: 'STUDENT',
      },
      select: { id: true },
    });

    const student = await transaction.student.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        name: studentName,
      },
      update: { name: studentName },
      select: { id: true },
    });

    return student.id;
  });
}

async function seedMongoReadingList(studentId: string): Promise<void> {
  const LiteratureModel =
    mongoose.models[Literature.name] ??
    mongoose.model(Literature.name, LiteratureSchema);
  const ReadingListModel =
    mongoose.models[ReadingList.name] ??
    mongoose.model(ReadingList.name, ReadingListSchema);

  await LiteratureModel.findOneAndUpdate(
    { _id: tc07.literatureId },
    {
      $set: {
        title: tc07.literatureTitle,
        author: 'TC-07 Testauteur',
        type: 'Book',
        description: 'Vaste fixture voor de leesstatus E2E-test.',
        level: '2F',
        themes: ['testen'],
        genre: ['Fictie'],
        length: 120,
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true },
  ).exec();

  await ReadingListModel.findOneAndUpdate(
    { studentId },
    {
      $set: {
        items: [{ literatureId: tc07.literatureId, read: false }],
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).exec();
}

async function seedTc06Data(studentId: string): Promise<void> {
  const LiteratureModel =
    mongoose.models[Literature.name] ??
    mongoose.model(Literature.name, LiteratureSchema);
  const ReadingListModel =
    mongoose.models[ReadingList.name] ??
    mongoose.model(ReadingList.name, ReadingListSchema);
  const ReadingProfileModel =
    mongoose.models[ReadingProfile.name] ??
    mongoose.model(ReadingProfile.name, ReadingProfileSchema);

  await LiteratureModel.findOneAndUpdate(
    { _id: tc06.catalogLiteratureId },
    {
      $set: {
        title: tc06.catalogLiteratureTitle,
        author: 'TC-06 Testauteur',
        type: 'Book',
        description: 'Vaste catalogusfixture voor de leeslijst E2E-test.',
        level: '2F',
        themes: ['testen'],
        genre: ['Fantasy'],
        length: 200,
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true },
  ).exec();

  await ReadingListModel.findOneAndUpdate(
    { studentId },
    { $set: { items: [] } },
    {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).exec();

  await ReadingProfileModel.findOneAndUpdate(
    { studentId },
    {
      $set: {
        readingLevel: '2F',
        genres: ['Fantasy'],
        themes: ['testen'],
        desiredLength: 'medium',
        readingGoal: 'Een boek lezen',
        answers: {},
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).exec();
}

try {
  await prisma.$connect();
  const tc06StudentId = await seedPostgresStudent(
    tc06.username,
    tc06.password,
    tc06.studentName,
  );
  const tc07StudentId = await seedPostgresStudent(
    tc07.username,
    tc07.password,
    tc07.studentName,
  );
  await mongoose.connect(mongoUrl);
  await seedTc06Data(tc06StudentId);
  await seedMongoReadingList(tc07StudentId);

  console.log(
    `Seeded ${tc06.username} with an empty reading list and profile.`,
  );
  console.log(
    `Seeded ${tc07.username} with one unread item: ${tc07.literatureTitle}.`,
  );
} finally {
  await Promise.all([prisma.$disconnect(), mongoose.disconnect()]);
}
