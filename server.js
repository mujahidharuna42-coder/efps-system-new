const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Create database connection
const db = new sqlite3.Database('./flights.db');

// Create flights table
db.run(`
    CREATE TABLE IF NOT EXISTS flights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flightNumber TEXT NOT NULL,
        aircraft TEXT,
        type TEXT NOT NULL,
        altitude TEXT,
        status TEXT DEFAULT 'Scheduled',
        time TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log('Database ready');

// ============ API ROUTES ============

// Get all flights
app.get('/api/flights', (req, res) => {
    db.all('SELECT * FROM flights ORDER BY createdAt DESC', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Add new flight
app.post('/api/flights', (req, res) => {
    const { flightNumber, aircraft, type, altitude, status, time } = req.body;
    
    db.run(
        `INSERT INTO flights (flightNumber, aircraft, type, altitude, status, time)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [flightNumber, aircraft, type, altitude, status, time],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Flight added' });
        }
    );
});

// Update flight
app.put('/api/flights/:id', (req, res) => {
    const { type, altitude, status } = req.body;
    const id = req.params.id;
    
    db.run(
        `UPDATE flights SET type = COALESCE(?, type), 
         altitude = COALESCE(?, altitude), 
         status = COALESCE(?, status)
         WHERE id = ?`,
        [type, altitude, status, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Flight updated' });
        }
    );
});

// Delete flight
app.delete('/api/flights/:id', (req, res) => {
    const id = req.params.id;
    
    db.run(`DELETE FROM flights WHERE id = ?`, id, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Flight deleted' });
    });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📋 API ready at http://localhost:${PORT}/api/flights`);
});