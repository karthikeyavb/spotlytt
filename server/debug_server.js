const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config({ path: './server/.env' }); // Adjust path if running from root

app.use(cors());
app.use(express.json());

// Debug logging
app.use((req, res, next) => {
    console.log(`[DEBUG] ${req.method} ${req.url}`);
    next();
});

// Try to mount the users route
try {
    const usersRoute = require('./routes/users');
    app.use('/api/users', usersRoute);
    console.log("Mounted /api/users");
} catch (e) {
    console.error("Failed to load users route:", e);
}

app.get('/', (req, res) => res.send('Debug Server Running'));

const PORT = 5002;
app.listen(PORT, () => {
    console.log(`Debug server running on port ${PORT}`);

    // Print routes
    app._router.stack.forEach(r => {
        if (r.route && r.route.path) {
            console.log(r.route.path);
        } else if (r.name === 'router') {
            console.log(`Router: ${r.regexp}`);
        }
    });
});
