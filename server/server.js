const path = require('path');
const dotenv = require('dotenv');
// Try to load .env file (only works locally, not on Vercel)
const envPath = path.join(__dirname, '.env');
const result = dotenv.config({ path: envPath });
if (result.error) {
    // This is expected on Vercel — env vars come from the dashboard
    console.log('No .env file found (expected on Vercel). Using environment variables from platform.');
}
console.log('Environment variables loaded:', {
    PORT: process.env.PORT,
    SUPABASE_URL: process.env.SUPABASE_URL ? 'Defined' : 'Undefined',
    SUPABASE_KEY: process.env.SUPABASE_KEY ? 'Defined' : 'Undefined',
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Defined' : 'Undefined',
    GMAIL_USER: process.env.GMAIL_USER ? 'Defined' : 'Undefined',
    GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? 'Defined' : 'Undefined'
});
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Force restart


const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const ALLOWED_ORIGINS = [
    'https://vercel.app',
    'https://spotlytt-rzat-karthikeyas-projects-c2214fa0.vercel.app/',
    'http://localhost:5173',
    'http://localhost:3000'
];

const io = new Server(server, {
    cors: {
        origin: ALLOWED_ORIGINS,
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 5000;

// Socket.IO Logic
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    socket.on('register_user', (userId) => {
        socket.join(userId); // Join own room for notifications/status
        onlineUsers.set(userId, socket.id);
        io.emit('user_status', { userId, status: 'online' });
        console.log(`User ${userId} came online`);

        // Send current online users to the new connection
        const onlineList = Array.from(onlineUsers.keys());
        socket.emit('online_users', onlineList);
    });

    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`User with ID: ${socket.id} joined room: ${room}`);
    });

    socket.on('send_message', (data) => {
        // data.room is the conversationId usually, but we might want to emit to specific user too?
        // Current logic: socket.to(data.room).emit...
        // If data.room is a conversation ID, users must join that conversation room. 
        // In MessagePage.jsx handleChatSelect joins `activeChat` (conversation ID).
        // This is fine for messages.
        socket.to(data.room).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
        let disconnectedUserId;
        for (const [userId, socketId] of onlineUsers.entries()) {
            if (socketId === socket.id) {
                disconnectedUserId = userId;
                break;
            }
        }
        if (disconnectedUserId) {
            onlineUsers.delete(disconnectedUserId);
            io.emit('user_status', { userId: disconnectedUserId, status: 'offline' });
            console.log(`User ${disconnectedUserId} went offline`);
        }
        console.log('User Disconnected', socket.id);
    });
});

// Middleware

// Security headers (X-Frame-Options, CSP, etc.) — fixes clickjacking
app.use(helmet({
    frameguard: { action: 'deny' },             // X-Frame-Options: DENY
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            frameAncestors: ["'none'"],          // CSP frame-ancestors 'none'
        }
    },
    crossOriginEmbedderPolicy: false,            // Allow cross-origin resources (Supabase storage)
}));

// CORS — restrict to allowed origins
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);
        if (ALLOWED_ORIGINS.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true
}));

app.use(express.json());
app.use(morgan('dev'));

// Disable caching for all API routes
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    next();
});

// Make io accessible to routes
app.set('io', io);

// Debug Middleware (only in development)
const fs = require('fs');
if (process.env.NODE_ENV !== 'production') {
    const debugLog = path.join(__dirname, 'debug.log');
    app.use((req, res, next) => {
        const timestamp = new Date().toISOString();
        const logMsg = `[${timestamp}] ${req.method} ${req.url}\n`;
        try {
            fs.appendFileSync(debugLog, logMsg);
        } catch (e) {
            console.error('Failed to write to debug.log:', e.message);
        }
        console.log(`🔍 ${logMsg.trim()}`);
        next();
    });
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/debug', require('./routes/debug'));
app.use('/api/account', require('./routes/account'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/admin', require('./routes/admin'));

// Cron Jobs
const cron = require('node-cron');
// Cleanup service removed as per user request for immediate deletion only

// Schedule Cleanup removed
// Run once on startup for safety/testing (optional, can be removed in prod)
// cleanupOldMedia();

app.get('/', (req, res) => {
    res.send('Spotlight API is running');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    // Don't leak internal error details to clients
    const message = process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again.'
        : err.message;
    res.status(500).json({ error: 'Server Error', message });
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);

        // Log registered routes for debugging
        console.log("Registered Routes:");
        app._router.stack.forEach(r => {
            if (r.route && r.route.path) {
                console.log(r.route.path);
            } else if (r.name === 'router') {
                // Middleware routers
                const regexp = r.regexp.toString();
                console.log(`Router: ${regexp}`);
            }
        });
    });
}

module.exports = app;
