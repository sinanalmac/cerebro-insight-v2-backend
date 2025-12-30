const bcrypt = require('bcrypt');

async function createHash() {
  const password = 'demo123456';
  const hash = await bcrypt.hash(password, 10);
  console.log('Password hash:', hash);

  console.log('\n\nSQL Command:');
  console.log(`INSERT INTO users (email, username, password, phone, created_at, updated_at) VALUES ('demo@cerebro.com', 'demo', '${hash}', NULL, NOW(), NOW());`);
}

createHash();
