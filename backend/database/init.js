const pool = require('../db');
const fs = require('fs');
const path = require('path');

const initializeDatabase = async () => {
  try {
    console.log('Initializing database...');

    // Read and execute schema (from root database folder)
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await pool.query(statement);
        } catch (err) {
          // Ignore "already exists" errors for types and tables
          if (err.code === '42710' || err.code === '42P07') {
            console.log(`Skipping: ${err.message}`);
          } else {
            throw err;
          }
        }
      }
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

module.exports = { initializeDatabase };
