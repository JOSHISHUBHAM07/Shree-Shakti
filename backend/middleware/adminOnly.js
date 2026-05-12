const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  const isAdmin = req.user.role === 'admin';

  if (!isAdmin) {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }

  next();
};

module.exports = adminOnly;
