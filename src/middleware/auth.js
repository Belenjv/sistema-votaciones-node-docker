function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Debe iniciar sesión para acceder al sistema.');
    return res.redirect('/login');
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.rol !== 'admin') {
    req.flash('error', 'No tiene permisos para realizar esta acción.');
    return res.redirect('/dashboard');
  }

  return next();
}

module.exports = {
  requireLogin,
  requireAdmin
};