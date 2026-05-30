const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }

  return res.render('auth/login', {
    title: 'Iniciar sesión'
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.execute(
      'SELECT * FROM usuarios WHERE email = ? AND estado = 1 LIMIT 1',
      [email]
    );

    const user = rows[0];

    if (!user) {
      req.flash('error', 'Correo o contraseña incorrectos.');
      return res.redirect('/login');
    }

    const passwordOk = await bcrypt.compare(password, user.password);

    if (!passwordOk) {
      req.flash('error', 'Correo o contraseña incorrectos.');
      return res.redirect('/login');
    }

    req.session.user = {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol
    };

    req.flash('success', 'Sesión iniciada correctamente.');
    return res.redirect('/dashboard');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Ocurrió un error al iniciar sesión.');
    return res.redirect('/login');
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;