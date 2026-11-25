const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'success', message: 'Server jalan' });
});

const pool = require('./config/db');

app.get('/api/v1/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) AS jumlah FROM "user"');
    res.json({
      status: 'success',
      message: 'Database terhubung',
      data: { jumlah_user: Number(result.rows[0].jumlah) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database tidak dapat dihubungi' });
  }
});

app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/profile', require('./routes/profile.routes'));
app.use('/api/v1/categories', require('./routes/category.routes'));
app.use('/api/v1/expenses', require('./routes/expense.routes'));
app.use('/api/v1/users', require('./routes/user.routes'));

app.use(require('./middlewares/notFound'));
app.use(require('./middlewares/errorHandler'));

module.exports = app;