import mysql from 'mysql2';

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'mainproject',
    password: process.env.DB_PASSWORD || 'mainproject',
    database: process.env.DB_NAME || 'foodlink',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        return;
    }
    console.log('Connected to the MySQL database.');
    connection.release();
});

export default db.promise();