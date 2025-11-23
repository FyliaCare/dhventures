const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Update this with your email
const ADMIN_EMAIL = 'admin@afrimall.com';

const dbPath = path.join(__dirname, 'afrimall.db');
const db = new sqlite3.Database(dbPath);

db.run(
  `UPDATE users SET roles = ? WHERE email = ?`,
  [JSON.stringify(['admin', 'customer']), ADMIN_EMAIL],
  function(err) {
    if (err) {
      console.error('❌ Error updating user:', err);
      return;
    }
    if (this.changes > 0) {
      console.log(`✅ Successfully made ${ADMIN_EMAIL} an ADMIN!`);
      console.log('🔄 Please refresh your browser and try again.');
    } else {
      console.log(`⚠️  User ${ADMIN_EMAIL} not found. Please register first.`);
      console.log('\n📝 To register:');
      console.log('   1. Go to http://localhost:3001/auth/register');
      console.log(`   2. Use email: ${ADMIN_EMAIL}`);
      console.log('   3. Use password: Admin123!');
      console.log('   4. Run this script again: node make-admin.js');
    }
    db.close();
  }
);
