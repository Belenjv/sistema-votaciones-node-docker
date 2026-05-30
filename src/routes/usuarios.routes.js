const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { requireLogin, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireLogin, async (req, res) => {
  const [usuarios] = await pool.execute(
    'SELECT id, nombre, email, rol, estado, created_at FROM usuarios ORDER BY id DESC'
  );

  res.render('usuarios/index', {
    title: 'Usuarios',
    usuarios
  });
});

router.get('/nuevo', requireLogin, requireAdmin, (req, res) => {
  res.render('usuarios/form', {
    title: 'Nuevo usuario',
    usuario: null,
    action: '/usuarios/nuevo'
  });
});

router.post('/nuevo', requireLogin, requireAdmin, async (req, res) => {
  const { nombre, email, password, rol, estado } = req.body;

  if (!nombre || !email || !password) {
    req.flash('error', 'Nombre, correo y contraseña son obligatorios.');
    return res.redirect('/usuarios/nuevo');
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    await pool.execute(
      'INSERT INTO usuarios (nombre, email, password, rol, estado) VALUES (?, ?, ?, ?, ?)',
      [nombre.trim(), email.trim(), hash, rol || 'operador', estado ? 1 : 0]
    );

    req.flash('success', 'Usuario creado correctamente.');
    return res.redirect('/usuarios');
  } catch (error) {
    console.error(error);
    req.flash('error', 'No se pudo crear el usuario. Verifique que el correo no esté repetido.');
    return res.redirect('/usuarios/nuevo');
  }
});

router.get('/:id/editar', requireLogin, requireAdmin, async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
  const usuario = rows[0];

  if (!usuario) {
    req.flash('error', 'Usuario no encontrado.');
    return res.redirect('/usuarios');
  }

  res.render('usuarios/form', {
    title: 'Editar usuario',
    usuario,
    action: `/usuarios/${usuario.id}/editar`
  });
});

router.post('/:id/editar', requireLogin, requireAdmin, async (req, res) => {
  const { nombre, email, password, rol, estado } = req.body;
  const id = req.params.id;

  if (!nombre || !email) {
    req.flash('error', 'Nombre y correo son obligatorios.');
    return res.redirect(`/usuarios/${id}/editar`);
  }

  try {
    if (password && password.trim() !== '') {
      const hash = await bcrypt.hash(password, 10);
      await pool.execute(
        'UPDATE usuarios SET nombre = ?, email = ?, password = ?, rol = ?, estado = ? WHERE id = ?',
        [nombre.trim(), email.trim(), hash, rol || 'operador', estado ? 1 : 0, id]
      );
    } else {
      await pool.execute(
        'UPDATE usuarios SET nombre = ?, email = ?, rol = ?, estado = ? WHERE id = ?',
        [nombre.trim(), email.trim(), rol || 'operador', estado ? 1 : 0, id]
      );
    }

    req.flash('success', 'Usuario actualizado correctamente.');
    return res.redirect('/usuarios');
  } catch (error) {
    console.error(error);
    req.flash('error', 'No se pudo actualizar el usuario.');
    return res.redirect(`/usuarios/${id}/editar`);
  }
});

router.post('/:id/desactivar', requireLogin, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);

  if (id === Number(req.session.user.id)) {
    req.flash('error', 'No puede desactivar su propio usuario.');
    return res.redirect('/usuarios');
  }

  await pool.execute('UPDATE usuarios SET estado = 0 WHERE id = ?', [id]);
  req.flash('success', 'Usuario desactivado correctamente.');
  return res.redirect('/usuarios');
});

module.exports = router;