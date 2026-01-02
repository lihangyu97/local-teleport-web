import express from 'express';
import cors from 'cors';
import os from 'os';
import filesRouter from './routes/files.js';
import downloadRouter from './routes/download.js';

const app = express();
const PORT = 3001;

function getLocalIP(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const LOCAL_IP = getLocalIP();

app.use(cors());
app.use(express.json());

app.get('/api/info', (_req, res) => {
  res.json({ ip: LOCAL_IP, port: 5173, homeDir: os.homedir() });
});

app.use(filesRouter);
app.use(downloadRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Local IP: http://${LOCAL_IP}:${PORT}`);
});
