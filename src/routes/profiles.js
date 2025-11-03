import { Router } from 'express';
import { getDb } from '../services/db.js';
import { ObjectId } from 'mongodb';

const router = Router();

// Create
router.post('/', async (req, res) => {
  try {
    const database = getDb();
    const body = req.body || {};
    const now = new Date();
    const doc = { ...body, createdAt: now, updatedAt: now };
    const result = await database.collection('profiles').insertOne(doc);
    res.status(201).json({ _id: result.insertedId, ...doc });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Read (list with filters)
router.get('/', async (req, res) => {
  const database = getDb();
  const { name, profileType, tag, limit = 20, skip = 0 } = req.query;
  const filter = {};
  if (name) filter.name = { $regex: String(name), $options: 'i' };
  if (profileType) filter.profileType = String(profileType);
  if (tag) filter['preferences.tags'] = String(tag);

  const docs = await database
    .collection('profiles')
    .find(filter)
    .skip(Number(skip))
    .limit(Math.min(Number(limit), 100))
    .toArray();
  res.json(docs);
});

// Read (by id)
router.get('/:id', async (req, res) => {
  try {
    const database = getDb();
    const doc = await database
      .collection('profiles')
      .findOne({ _id: new ObjectId(req.params.id) });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json(doc);
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// Update (partial) – demonstrates flexibility by upserting arbitrary fields
router.patch('/:id', async (req, res) => {
  try {
    const database = getDb();
    const update = { $set: { ...req.body, updatedAt: new Date() } };
    const result = await database
      .collection('profiles')
      .findOneAndUpdate({ _id: new ObjectId(req.params.id) }, update, {
        returnDocument: 'after',
      });
    if (!result.value) return res.status(404).json({ error: 'Not found' });
    res.json(result.value);
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// Replace (full)
router.put('/:id', async (req, res) => {
  try {
    const database = getDb();
    const replacement = { ...req.body, updatedAt: new Date() };
    const result = await database
      .collection('profiles')
      .findOneAndReplace({ _id: new ObjectId(req.params.id) }, replacement, {
        returnDocument: 'after',
      });
    if (!result.value) return res.status(404).json({ error: 'Not found' });
    res.json(result.value);
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    const database = getDb();
    const result = await database
      .collection('profiles')
      .deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

export default router;


