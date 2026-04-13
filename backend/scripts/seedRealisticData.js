const pool = require('../db');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const seedRealisticData = async () => {
  try {
    console.log('📊 Initializing database schema...');
    
    // Initialize schema first
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await pool.query(statement);
        } catch (err) {
          if (err.code === '42710' || err.code === '42P07') {
            // Ignore "already exists" errors
          } else {
            throw err;
          }
        }
      }
    }
    console.log('✅ Schema initialized\n');

    console.log('🗑️  Clearing old seed data...');

    // Delete in correct order (foreign key constraints)
    await pool.query('DELETE FROM ratings');
    await pool.query('DELETE FROM stores');
    await pool.query('DELETE FROM users WHERE role = $1', ['user']);
    await pool.query('DELETE FROM users WHERE role = $1', ['store_owner']);

    console.log('✅ Old data cleared\n');

    // Hash the password
    const password = 'Password@123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert realistic normal users
    const normalUsers = [
      {
        name: 'Michael Johnson Williams',
        email: 'michael.johnson@email.com',
        address: '456 Oak Avenue, San Francisco, CA 94102'
      },
      {
        name: 'Sarah Anderson Martinez',
        email: 'sarah.anderson@email.com',
        address: '789 Maple Drive, New York, NY 10001'
      },
      {
        name: 'James Christopher Brown',
        email: 'james.brown@email.com',
        address: '321 Pine Street, Los Angeles, CA 90001'
      },
      {
        name: 'Emily Davis Thompson',
        email: 'emily.davis@email.com',
        address: '654 Elm Road, Chicago, IL 60601'
      },
      {
        name: 'Robert Wilson Garcia',
        email: 'robert.wilson@email.com',
        address: '987 Cedar Lane, Houston, TX 77001'
      }
    ];

    console.log('📝 Adding 5 realistic normal users...');
    for (const user of normalUsers) {
      await pool.query(
        'INSERT INTO users (name, email, address, password, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING',
        [
          user.name,
          user.email,
          user.address,
          hashedPassword,
          'user'
        ]
      );
    }
    console.log('✅ Users added\n');

    // Insert realistic store owners
    const storeOwners = [
      {
        name: 'David Christopher Kumar',
        email: 'david.kumar@email.com',
        address: '111 Business Plaza, Seattle, WA 98101'
      },
      {
        name: 'Jennifer Lee Washington',
        email: 'jennifer.lee@email.com',
        address: '222 Market Street, Boston, MA 02101'
      },
      {
        name: 'Marcus Antonio Rodriguez',
        email: 'marcus.rodriguez@email.com',
        address: '333 Commerce Drive, Miami, FL 33101'
      }
    ];

    console.log('📝 Adding 3 realistic store owners...');
    for (const owner of storeOwners) {
      await pool.query(
        'INSERT INTO users (name, email, address, password, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING',
        [
          owner.name,
          owner.email,
          owner.address,
          hashedPassword,
          'store_owner'
        ]
      );
    }
    console.log('✅ Store owners added\n');

    // Get store owner IDs
    const ownerResult = await pool.query(
      'SELECT id, name FROM users WHERE role = $1 ORDER BY name',
      ['store_owner']
    );
    const owners = ownerResult.rows;
    console.log(`📝 Assigning stores to ${owners.length} store owners...\n`);

    // Insert realistic stores and assign to different owners
    const stores = [
      {
        name: 'Apple Premium Electronics Store',
        email: 'apple.store@example.com',
        address: '100 Tech Avenue, San Francisco, CA 94102',
        ownerIndex: 0
      },
      {
        name: 'Target Retail Superstore Downtown',
        email: 'target.downtown@example.com',
        address: '200 Main Street, New York, NY 10001',
        ownerIndex: 0
      },
      {
        name: 'Best Buy Electronics Outlet',
        email: 'bestbuy.outlet@example.com',
        address: '300 Commerce Boulevard, Los Angeles, CA 90001',
        ownerIndex: 1
      },
      {
        name: 'Walmart Supercenter Grand',
        email: 'walmart.grand@example.com',
        address: '400 Shopping Plaza, Chicago, IL 60601',
        ownerIndex: 1
      },
      {
        name: 'Costco Wholesale Membership Club',
        email: 'costco.membership@example.com',
        address: '500 Warehouse Drive, Houston, TX 77001',
        ownerIndex: 1
      },
      {
        name: 'Home Depot Home Improvement Center',
        email: 'homedepot.center@example.com',
        address: '600 Construction Lane, Phoenix, AZ 85001',
        ownerIndex: 2
      },
      {
        name: 'Nike Athletic Apparel Flagship',
        email: 'nike.flagship@example.com',
        address: '700 Fashion Street, Seattle, WA 98101',
        ownerIndex: 2
      },
      {
        name: 'Starbucks Coffee Roastery',
        email: 'starbucks.roastery@example.com',
        address: '800 Brew Avenue, Boston, MA 02101',
        ownerIndex: 0
      }
    ];

    console.log('📝 Adding 8 realistic brand stores...');
    for (const store of stores) {
      const ownerId = owners[store.ownerIndex]?.id;
      await pool.query(
        'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING',
        [store.name, store.email, store.address, ownerId]
      );
      console.log(`  ✓ ${store.name} → ${owners[store.ownerIndex]?.name}`);
    }
    console.log('✅ Stores added with owner assignments\n');

    console.log('═'.repeat(50));
    console.log('✅ Realistic seed data loaded successfully!');
    console.log('═'.repeat(50));
    console.log('\n📊 Summary:');
    console.log('  • 5 Normal Users');
    console.log('  • 3 Store Owners');
    console.log('  • 8 Stores (Real Brand Names)');
    console.log('\n🔐 Default password for all users: Password@123\n');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    process.exit(1);
  }
};

seedRealisticData();
