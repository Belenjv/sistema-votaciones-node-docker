const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireLogin, async (req, res) => {
  try {
    const [[usuarios]] = await pool.execute('SELECT COUNT(*) AS total FROM usuarios WHERE estado = 1');
    const [[votaciones]] = await pool.execute('SELECT COUNT(*) AS total FROM votaciones');
    const [[mesas]] = await pool.execute('SELECT COUNT(*) AS total FROM mesas');
    const [[votos]] = await pool.execute('SELECT COALESCE(SUM(votos), 0) AS total FROM resultados');

    return res.render('dashboard/index', {
      title: 'Panel principal',
      stats: {
        usuarios: usuarios.total,
        votaciones: votaciones.total,
        mesas: mesas.total,
        votos: votos.total
      }
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'No se pudo cargar el panel principal.');
    return res.redirect('/login');
  }
});

module.exports = router;