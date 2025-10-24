const path = require('path');
module.exports = {
  development: {
    client: 'sqlite3',
    connection: { filename: process.env.DATABASE_FILE || path.resolve(__dirname, 'data/visiom.sqlite') },
    useNullAsDefault: true,
  }
};
