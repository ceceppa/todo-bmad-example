const path = require('path');

module.exports = {
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'file:' + path.resolve(__dirname, 'dev.db'),
    },
  },
};
