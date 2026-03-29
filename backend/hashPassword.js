/**
 * Password Hashing Utility Script
 * 
 * This script generates bcrypt password hashes for database updates.
 * Usage: node hashPassword.js
 * 
 * Company: Wingspann Global Pvt Ltd
 * Production-Safe: Yes (no DB writes, just console output)
 */

const bcrypt = require('bcryptjs');

const PASSWORD_TO_HASH = 'Admin@123';
const SALT_ROUNDS = 10;

async function hashPassword() {
  try {
    console.log('\n========================================');
    console.log('Password Hash Generator');
    console.log('========================================\n');
    
    console.log(`Password to hash: ${PASSWORD_TO_HASH}`);
    console.log(`Salt rounds: ${SALT_ROUNDS}`);
    console.log('\nGenerating hash...\n');

    const passwordHash = await bcrypt.hash(PASSWORD_TO_HASH, SALT_ROUNDS);

    console.log('Generated Password Hash:');
    console.log('------------------------');
    console.log(passwordHash);
    console.log('\n========================================\n');
    
    console.log('Copy the hash above and use in SQL query:\n');
    console.log(`UPDATE users`);
    console.log(`SET password_hash = '${passwordHash}'`);
    console.log(`WHERE username = 'admin'`);
    console.log(`AND is_deleted = FALSE`);
    console.log(`AND is_active = TRUE;\n`);

  } catch (err) {
    console.error('Error generating password hash:', err.message);
    process.exit(1);
  }
}

// Run hash generation
hashPassword();
