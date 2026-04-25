import db from '../config/db.js';

const setupTables = async () => {
    try {
        console.log('Setting up database tables...');

        // Users Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                role ENUM('donor', 'receiver', 'volunteer', 'admin') NOT NULL,
                is_active BOOLEAN DEFAULT FALSE,
                is_verified BOOLEAN DEFAULT FALSE,
                address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table checked/created.');

        // Donations Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS donations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                donor_id INT NOT NULL,
                food_type VARCHAR(100) NOT NULL,
                quantity VARCHAR(100) NOT NULL,
                expiry_time DATETIME NOT NULL,
                pickup_location TEXT NOT NULL,
                delivery_location TEXT,
                image_url VARCHAR(255),
                status ENUM('posted', 'accepted', 'picked', 'delivered', 'rejected', 'cancelled', 'expired') DEFAULT 'posted',
                receiver_id INT DEFAULT NULL,
                volunteer_id INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE SET NULL,
                FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('Donations table checked/created.');

        // Notifications Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                message TEXT NOT NULL,
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);
        console.log('Notifications table checked/created.');

        // Rewards Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS rewards (
                id INT AUTO_INCREMENT PRIMARY KEY,
                volunteer_id INT NOT NULL,
                donation_id INT NOT NULL,
                points INT DEFAULT 10,
                earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE CASCADE
            )
        `);
        console.log('Rewards table checked/created.');

        // Complaints Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS complaints (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                donation_id INT DEFAULT NULL,
                subject VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                status ENUM('pending', 'in-progress', 'resolved') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE SET NULL
            )
        `);
        console.log('Complaints table checked/created.');

        console.log('Database setup complete.');
        process.exit();
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
};

setupTables();
