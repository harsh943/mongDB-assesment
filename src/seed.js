import dotenv from 'dotenv';
dotenv.config();

import { connectToDatabase, ensureCollections, closeDatabase, getDb } from './services/db.js';

async function run() {
  await connectToDatabase();
  await ensureCollections();
  const db = getDb();
  const profiles = db.collection('profiles');

  await profiles.deleteMany({});

  const docs = [
    {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      profileType: 'student',
      details: { gpa: 3.8, major: 'Computer Science' },
      preferences: { theme: 'dark', tags: ['cs', 'ai'], notifications: { email: true } },
      socialLinks: [{ platform: 'linkedin', url: 'https://linkedin.com/in/alice' }],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: 'Ben Creator',
      email: 'ben@example.com',
      profileType: 'creator',
      details: { channelName: 'BenCreates', niches: ['photography', 'video'] },
      preferences: { theme: 'light', tags: ['content', 'media'], sponsorshipsOpen: true },
      socialLinks: [
        { platform: 'youtube', url: 'https://youtube.com/@bencreates' },
        { platform: 'instagram', url: 'https://instagram.com/ben' },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: 'Chloe Dev',
      email: 'chloe@example.com',
      profileType: 'developer',
      details: { primaryLanguage: 'TypeScript', yearsExperience: 5, techStack: ['Node', 'MongoDB'] },
      preferences: { tags: ['backend', 'open-source'], editor: { name: 'VSCode', theme: 'One Dark' } },
      socialLinks: [{ platform: 'github', url: 'https://github.com/chloe' }],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    // Demonstrate flexibility: arbitrary additional fields
    {
      name: 'Darren Flex',
      profileType: 'developer',
      details: { primaryLanguage: 'Python', yearsExperience: 2, techStack: ['FastAPI'] },
      preferences: { tags: ['ml'], newsletter: { weekly: true, topics: ['ml', 'data'] } },
      badges: ['early-adopter', 'beta-tester'],
      location: { city: 'Toronto', country: 'CA' },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const result = await profiles.insertMany(docs);
  // eslint-disable-next-line no-console
  console.log(`Inserted ${result.insertedCount || Object.keys(result.insertedIds).length} profiles`);
  await closeDatabase();
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err);
  process.exit(1);
});


