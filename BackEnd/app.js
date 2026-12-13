const path = require('path');
const fs = require('fs');

const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const multer = require('multer');

const feedRoutes = require('./routes/feed');
const authRoutes = require('./routes/auth');

const app = express();
const mongoUri =
  process.env.MONGODB_URI ||
  process.env.mongodb_url ||
  process.env.MONGODB_URL;
const jwtSecret = process.env.JWT_SECRET;
const port = process.env.PORT || 8080;
const frontendOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim())
  : '*';

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin =
    !origin ||
    frontendOrigins === '*' ||
    frontendOrigins.includes(origin);
  if (isAllowedOrigin) {
    res.setHeader(
      'Access-Control-Allow-Origin',
      frontendOrigins === '*' ? '*' : origin || '*'
    );
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader(
    'Access-Control-Allow-Methods',
    'OPTIONS, GET, POST, PUT, PATCH, DELETE'
  );
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.get('/health', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    mongoConfigured: Boolean(
      process.env.MONGODB_URI ||
      process.env.mongodb_url ||
      process.env.MONGODB_URL
    ),
    jwtConfigured: Boolean(process.env.JWT_SECRET)
  });
});

const imagesPath = process.env.VERCEL
  ? '/tmp/rest-images'
  : path.join(__dirname, 'images');
fs.mkdirSync(imagesPath, { recursive: true });

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesPath);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === 'image/png' ||
    file.mimetype === 'image/jpg' ||
    file.mimetype === 'image/jpeg'
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

// app.use(bodyParser.urlencoded()); // x-www-form-urlencoded <form>
app.use(bodyParser.json()); // application/json
app.use(
  multer({ storage: fileStorage, fileFilter: fileFilter }).single('image')
);
app.use('/images', express.static(imagesPath));

app.use('/feed', feedRoutes);
app.use('/auth', authRoutes);

app.use((error, req, res, next) => {
  console.log(error);
  const status = error.statusCode || 500;
  const message = error.message;
  const data = error.data;
  res.status(status).json({ message: message, data: data });
});

async function startServer() {
  await mongoose.connect(mongoUri);
  const server = app.listen(port);
  const io = require('./socket').init(server, {
    cors: { origin: frontendOrigins, methods: ['GET', 'POST'] }
  });
  io.on('connection', socket => {
    console.log('Client connected');
  });
}

if (require.main === module) {
  startServer().catch(err => console.log(err));
}

module.exports = app;
