const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'appointments.json');
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'admin123';

const activeTokens = new Set();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const today = new Date().toISOString().split('T')[0];
    const seed = [
      {
        id: 'RLH-1001',
        patientName: 'Ananya Rao',
        phone: '+91 98450 11223',
        email: 'ananya.rao@example.com',
        age: 34,
        gender: 'Female',
        department: 'Cardiology',
        doctor: 'Dr. Ramesh Kulkarni',
        date: today,
        timeSlot: '10:00 AM',
        visitType: 'In-Person Consultation',
        notes: 'Routine ECG and blood pressure follow-up.',
        status: 'Confirmed',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 'RLH-1002',
        patientName: 'Vikram Gowda',
        phone: '+91 99001 44556',
        email: 'vikram.g@example.com',
        age: 48,
        gender: 'Male',
        department: 'Orthopedics',
        doctor: 'Dr. Priya Nair',
        date: today,
        timeSlot: '11:30 AM',
        visitType: 'In-Person Consultation',
        notes: 'Right knee pain after jogging.',
        status: 'Pending',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'RLH-1003',
        patientName: 'Meera Deshmukh',
        phone: '+91 97312 77889',
        email: 'meera.d@example.com',
        age: 29,
        gender: 'Female',
        department: 'Obstetrics & Gynecology',
        doctor: 'Dr. Kavitha Shetty',
        date: today,
        timeSlot: '02:30 PM',
        visitType: 'In-Person Consultation',
        notes: 'Prenatal checkup.',
        status: 'Confirmed',
        createdAt: new Date(Date.now() - 43200000).toISOString()
      },
      {
        id: 'RLH-1004',
        patientName: 'Karthik Hegde',
        phone: '+91 98862 33445',
        email: 'karthik.h@example.com',
        age: 7,
        gender: 'Male',
        department: 'Pediatrics',
        doctor: 'Dr. Arjun Menon',
        date: today,
        timeSlot: '04:00 PM',
        visitType: 'Vaccination / Wellness',
        notes: 'Annual pediatric checkup.',
        status: 'Completed',
        createdAt: new Date(Date.now() - 172800000).toISOString()
      }
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

function readAppointments() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeAppointments(list) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isAuthorized(req) {
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return Boolean(token && activeTokens.has(token));
}

function serveStatic(reqPath, res) {
  let cleanPath = reqPath.split('?')[0];
  if (cleanPath === '/' || cleanPath === '') {
    cleanPath = '/index.html';
  } else if (cleanPath === '/admin') {
    cleanPath = '/admin.html';
  }

  const safePath = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, hospital: 'Ramaiah Leena Hospital' });
  }

  if (pathname === '/api/admin/login' && req.method === 'POST') {
    try {
      const { passcode } = await parseBody(req);
      if (passcode === ADMIN_PASSCODE) {
        const token = crypto.randomBytes(24).toString('hex');
        activeTokens.add(token);
        return sendJson(res, 200, { ok: true, token });
      }
      return sendJson(res, 401, { ok: false, error: 'Invalid admin passcode' });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/appointments' && req.method === 'GET') {
    if (!isAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    }
    let items = readAppointments();
    const statusFilter = urlObj.searchParams.get('status');
    const search = (urlObj.searchParams.get('search') || '').trim().toLowerCase();

    if (statusFilter && statusFilter !== 'All') {
      items = items.filter(a => a.status.toLowerCase() === statusFilter.toLowerCase());
    }
    if (search) {
      items = items.filter(a =>
        [a.id, a.patientName, a.phone, a.department, a.doctor, a.date]
          .filter(Boolean)
          .some(v => String(v).toLowerCase().includes(search))
      );
    }
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, { ok: true, appointments: items });
  }

  if (pathname === '/api/appointments' && req.method === 'POST') {
    try {
      const data = await parseBody(req);
      const required = ['patientName', 'phone', 'department', 'doctor', 'date', 'timeSlot'];
      for (const field of required) {
        if (!data[field] || !String(data[field]).trim()) {
          return sendJson(res, 400, { ok: false, error: `Missing required field: ${field}` });
        }
      }

      const items = readAppointments();
      const nextNum = 1001 + items.length + Math.floor(Math.random() * 50);
      const appointment = {
        id: `RLH-${nextNum}`,
        patientName: String(data.patientName).trim(),
        phone: String(data.phone).trim(),
        email: data.email ? String(data.email).trim() : '',
        age: data.age ? Number(data.age) : null,
        gender: data.gender ? String(data.gender).trim() : 'Not specified',
        department: String(data.department).trim(),
        doctor: String(data.doctor).trim(),
        date: String(data.date).trim(),
        timeSlot: String(data.timeSlot).trim(),
        visitType: data.visitType ? String(data.visitType).trim() : 'In-Person Consultation',
        notes: data.notes ? String(data.notes).trim() : '',
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      items.unshift(appointment);
      writeAppointments(items);
      return sendJson(res, 201, { ok: true, appointment });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/appointments/') && req.method === 'PATCH') {
    if (!isAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    }
    const id = decodeURIComponent(pathname.slice('/api/appointments/'.length));
    try {
      const updates = await parseBody(req);
      const items = readAppointments();
      const idx = items.findIndex(a => a.id === id);
      if (idx === -1) {
        return sendJson(res, 404, { ok: false, error: 'Appointment not found' });
      }
      const allowedStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
      if (updates.status && !allowedStatuses.includes(updates.status)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid status' });
      }
      const editable = ['status', 'date', 'timeSlot', 'doctor', 'department', 'notes'];
      for (const key of editable) {
        if (updates[key] !== undefined) {
          items[idx][key] = String(updates[key]).trim();
        }
      }
      items[idx].updatedAt = new Date().toISOString();
      writeAppointments(items);
      return sendJson(res, 200, { ok: true, appointment: items[idx] });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname.startsWith('/api/appointments/') && req.method === 'DELETE') {
    if (!isAuthorized(req)) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    }
    const id = decodeURIComponent(pathname.slice('/api/appointments/'.length));
    const items = readAppointments();
    const filtered = items.filter(a => a.id !== id);
    if (filtered.length === items.length) {
      return sendJson(res, 404, { ok: false, error: 'Appointment not found' });
    }
    writeAppointments(filtered);
    return sendJson(res, 200, { ok: true });
  }

  serveStatic(pathname, res);
});

ensureDataFile();
server.listen(PORT, () => {
  console.log(`Ramaiah Leena Hospital server running at http://localhost:${PORT}`);
  console.log(`Admin portal available at http://localhost:${PORT}/admin`);
});
