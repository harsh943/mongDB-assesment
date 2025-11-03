import { MongoClient } from 'mongodb';

let client;
let db;

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB || 'flexible_profiles_db';

  client = new MongoClient(uri, {
    // sensible defaults
    maxPoolSize: 10,
  });
  await client.connect();
  db = client.db(dbName);
  return db;
}

export function getDb() {
  if (!db) throw new Error('Database not connected');
  return db;
}

export async function closeDatabase() {
  if (client) await client.close();
}

// Set up collection with a flexible JSON Schema validator that demonstrates NoSQL benefit
export async function ensureCollections() {
  const database = getDb();
  const collections = await database.listCollections().toArray();
  const hasProfiles = collections.some((c) => c.name === 'profiles');

  const jsonSchema = {
    bsonType: 'object',
    required: ['name'],
    additionalProperties: true, // allow flexible fields at root
    properties: {
      _id: {},
      name: { bsonType: 'string', description: 'User full name' },
      email: { bsonType: 'string' },
      profileType: { enum: ['student', 'creator', 'developer'] },
      // flexible nested structures
      preferences: { bsonType: 'object', additionalProperties: true },
      socialLinks: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          required: ['platform', 'url'],
          additionalProperties: true,
          properties: {
            platform: { bsonType: 'string' },
            url: { bsonType: 'string' },
          },
        },
      },
      // make details fully flexible to avoid validation edge cases
      details: { bsonType: 'object', additionalProperties: true },
    },
  };

  if (!hasProfiles) {
    await database.createCollection('profiles', {
      validator: { $jsonSchema: jsonSchema },
      validationLevel: 'moderate',
    });

    await database.collection('profiles').createIndex({ email: 1 }, { unique: true, sparse: true });
    await database.collection('profiles').createIndex({ name: 1 });
    await database.collection('profiles').createIndex({ 'preferences.tags': 1 });
  } else {
    // update existing validator to the relaxed version
    await database.command({
      collMod: 'profiles',
      validator: { $jsonSchema: jsonSchema },
      validationLevel: 'moderate',
    });
  }
}


