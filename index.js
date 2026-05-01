const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3000;
const logFile = path.join(__dirname, 'visitors.log');
const backupFile = path.join(__dirname, 'backup.log');

// Ensure log file exists
if (!fs.existsSync(logFile)) {
    fs.writeFileSync(logFile, '');
}

const server = http.createServer((req, res) => {

    // Helper for sending response
    const sendResponse = (status, data, contentType = 'text/plain') => {
        res.writeHead(status, { 'Content-Type': contentType });
        res.end(data);
    };

    // ROUTES
    if (req.method === 'GET' && req.url === '/updateUser') {
        const timestamp = new Date().toISOString() + '\n';

        fs.appendFile(logFile, timestamp, (err) => {
            if (err) return sendResponse(500, 'Error writing log');
            sendResponse(200, 'User updated with timestamp');
        });
    }

    else if (req.method === 'GET' && req.url === '/saveLog') {
        fs.readFile(logFile, 'utf-8', (err, data) => {
            if (err) return sendResponse(500, 'Error reading log');
            sendResponse(200, data);
        });
    }

    else if (req.method === 'POST' && req.url === '/backup') {
        fs.readFile(logFile, (err, data) => {
            if (err) return sendResponse(500, 'Error reading log');

            fs.writeFile(backupFile, data, (err) => {
                if (err) return sendResponse(500, 'Error creating backup');
                sendResponse(200, 'Backup created successfully');
            });
        });
    }

    else if (req.method === 'GET' && req.url === '/clearLog') {
        fs.writeFile(logFile, '', (err) => {
            if (err) return sendResponse(500, 'Error clearing log');
            sendResponse(200, 'Log cleared');
        });
    }

    else if (req.method === 'GET' && req.url === '/serverinfo') {
        const info = {
            platform: os.platform(),
            architecture: os.arch(),
            cpuCount: os.cpus().length,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            uptime: os.uptime(),
            hostname: os.hostname()
        };

        sendResponse(200, JSON.stringify(info, null, 2), 'application/json');
    }

    else {
        sendResponse(404, 'Route not found');
    }
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});