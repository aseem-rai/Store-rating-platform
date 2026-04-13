const bcrypt = require('bcryptjs');
const pool = require('../db');
require('dotenv').config();

const createFirstAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await pool.query(
      'SELECT id FROM users WHERE role = $1 LIMIT 1',
      ['admin']
    );

    if (adminExists.rows.length > 0) {
      console.log('❌ Admin already exists!');
      process.exit(1);
    }

    // Hardcoded admin credentials (change these!)
    const adminData = {
      name: 'System Administrator With Testing Name',
      email: 'admin@example.com',
      address: '123 Admin Street, Admin City, AC 12345',
      password: 'Admin@12345'
    };

    console.log('\n🔐 Creating First Admin User...');
    console.log('─'.repeat(50));
    console.log(`Name: ${adminData.name}`);
    console.log(`Email: ${adminData.email}`);
    console.log(`Password: ${adminData.password}`);
    console.log('─'.repeat(50));

    // Hash password
    const hashedPassword = await bcrypt.hash(adminData.password, 10);

    // Create admin user
    const result = await pool.query(
      'INSERT INTO users (name, email, address, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
      [adminData.name, adminData.email, adminData.address, hashedPassword, 'admin']
    );

    console.log('\n✅ Admin created successfully!');
    console.log(`ID: ${result.rows[0].id}`);
    console.log('\n💡 Use these credentials to login:\n');
    console.log(`  Email: ${adminData.email}`);
    console.log(`  Password: ${adminData.password}`);
    console.log('\n⚠️  IMPORTANT: Change the password after first login!\n');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

createFirstAdmin();
