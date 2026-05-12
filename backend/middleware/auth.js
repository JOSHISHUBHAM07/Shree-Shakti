const supabase = require('../supabase');

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    if (supabase) {
      // Verify token with Supabase
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) return res.status(401).json({ message: 'Invalid or expired token.' });

      // Try to get the profile from public.users table
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('id, email, role, name')
        .eq('id', user.id)
        .single();

      if (profile && !profileError) {
        // Prefer table role, but also respect app_metadata admin
        const role = profile.role === 'admin'
          || user.app_metadata?.role === 'admin'
          ? 'admin' : (profile.role || 'customer');
        req.user = { ...profile, role };
      } else {
        // User not yet in public.users — auto-create the row
        const name = user.user_metadata?.full_name
          || user.user_metadata?.name
          || user.email?.split('@')[0]
          || 'User';
        const role = user.app_metadata?.role === 'admin' ? 'admin' : 'customer';

        // Upsert silently (don't block the request if this fails)
        supabase.from('users').upsert(
          { id: user.id, name, email: user.email, role },
          { onConflict: 'id' }
        ).then(() => {}).catch(() => {});

        req.user = { id: user.id, email: user.email, name, role };
      }

      return next();
    }

    // Mock fallback (no Supabase)
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = decoded;
    return next();

  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

module.exports = auth;
