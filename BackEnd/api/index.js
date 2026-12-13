const mongoose = require('mongoose');
const app = require('../app');

let connection;

module.exports = async function handler(request, response) {
  if (request.url === '/health' || request.url.startsWith('/health?')) {
    return app(request, response);
  }

  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) {
      return response.status(503).json({
        status: 'error',
        reason: 'MONGODB_URI is not configured'
      });
    }
    try {
      connection ||= mongoose.connect(process.env.MONGODB_URI);
      await connection;
    } catch (error) {
      console.error('MongoDB connection failed:', error.name || 'UnknownError');
      connection = undefined;
      return response.status(503).json({
        status: 'error',
        reason: 'Database connection failed'
      });
    }
  }
  return app(request, response);
};
