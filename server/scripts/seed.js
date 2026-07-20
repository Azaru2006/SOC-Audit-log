/**
 * Seeds the database with realistic sample audit log records for local testing.
 * Usage: node scripts/seed.js [count]  (default count: 10000)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Log = require('../models/Log');

const ACTORS = ['priya.s', 'arjun.k', 'mei.chen', 'diego.r', 'fatima.h', 'liam.o', 'noah.b', 'sara.w', 'admin.bot', 'ci-pipeline'];
const ROLES = ['admin', 'developer', 'analyst', 'auditor', 'service-account', 'guest'];
const ACTIONS = ['LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'READ', 'EXPORT', 'PERMISSION_CHANGE'];
const RESOURCE_TYPES = ['database', 'user-account', 'file', 'api-key', 'server', 'config', 'billing'];
const REGIONS = ['us-east-1', 'us-west-2', 'eu-central-1', 'ap-south-1', 'sa-east-1'];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['Resolved', 'Unresolved'];

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomIp = () => `${randomFrom([10, 172, 192])}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
const randomDate = () => {
  const now = Date.now();
  const past = now - 1000 * 60 * 60 * 24 * 90; // last 90 days
  return new Date(past + Math.random() * (now - past));
};

const generateRecord = (i) => ({
  actor: randomFrom(ACTORS),
  role: randomFrom(ROLES),
  action: randomFrom(ACTIONS),
  resource: `resource-${(i % 500) + 1}`,
  resourceType: randomFrom(RESOURCE_TYPES),
  ipAddress: randomIp(),
  region: randomFrom(REGIONS),
  severity: randomFrom(SEVERITIES),
  status: randomFrom(STATUSES),
  timestamp: randomDate(),
});

const seed = async () => {
  const count = parseInt(process.argv[2], 10) || 10000;
  await connectDB();

  console.log(`Generating ${count} sample records...`);
  const records = Array.from({ length: count }, (_, i) => generateRecord(i));

  console.log('Clearing existing logs...');
  await Log.deleteMany({});

  console.log('Inserting records in batches...');
  const BATCH_SIZE = 2000;
  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE);
    await Log.insertMany(batch, { ordered: false });
    console.log(`Inserted ${Math.min(i + BATCH_SIZE, records.length)}/${records.length}`);
  }

  console.log('Seeding complete.');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
