const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');

const storeFile = path.join(__dirname, '..', '..', 'database', 'users.test.json');
process.env.USER_STORE_FILE = storeFile;

const modelPath = '../models/usermodel';
delete require.cache[require.resolve(modelPath)];
const { createUser, findUserByUsername, updateLastLoginTime } = require(modelPath);

test('persists users to a JSON file store', async () => {
  await fs.writeFile(storeFile, JSON.stringify({ users: [] }, null, 2));

  const created = await createUser('tester', '1234567890', 'hashed-password', '0000');
  assert.equal(created.username, 'tester');

  const found = await findUserByUsername('tester');
  assert.equal(found.phone, '1234567890');

  await updateLastLoginTime('tester');
  const updated = await findUserByUsername('tester');
  assert.ok(updated.last_login);

  await fs.unlink(storeFile);
});
