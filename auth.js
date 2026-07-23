const express = require("express");
const router = express.Router();
const { login, register } = require("../controllers/authController");
const db = require("../db");

router.post("/login", login);
router.post("/register", register);

router.post("/feedback", async (req, res) => {
    const { username, sessionTitle, rating, comments } = req.body;

    if (!username || !sessionTitle || !rating) {
        return res.status(400).json({ message: "Username, session title, and rating are required." });
    }

    try {
        await new Promise((resolve, reject) => {
            db.run(
                'INSERT INTO feedbacks(username, session_title, rating, comments, created_at) VALUES(?, ?, ?, ?, ?)',
                [username, sessionTitle, Number(rating), comments || '', new Date().toISOString()],
                function (err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
        return res.status(201).json({ message: "Feedback saved successfully." });
    } catch (error) {
        console.error("Feedback save error:", error);
        return res.status(500).json({ message: "Unable to save feedback." });
    }
});

module.exports = router;
