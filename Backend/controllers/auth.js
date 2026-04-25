import db from "../config/db.js";

export const register = (req, res) => {
    const { name, email, phone, password, role } = req.body;

    // Check if user already exists
    const checkUserSql = "SELECT * FROM users WHERE email = ?";
    db.query(checkUserSql, [email], (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length) return res.status(409).json("User already exists!");

        // Insert new user (Plain text password as requested)
        const insertUserSql = "INSERT INTO users(`name`,`email`,`phone`,`password`,`role`) VALUES (?)";
        const values = [name, email, phone, password, role];

        db.query(insertUserSql, [values], (err, data) => {
            if (err) return res.status(500).json(err);
            const user = { name, email, role };
            return res.status(200).json({ message: "User has been created.", user });
        });
    });
};

export const login = (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length === 0) return res.status(404).json("User not found!");

        // Check password (Plain text comparison as requested)
        const user = data[0];
        if (password !== user.password) {
            return res.status(400).json("Wrong password or username!");
        }

        // Return user info without password
        const { password: userPassword, ...other } = user;
        res.status(200).json({ message: "Login successful", user: other });
    });
};