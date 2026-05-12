const rateLimitMap = new Map();

const rateLimit = (options = { windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests, please try again later.' }) => {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    if (!rateLimitMap.has(ip)) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + options.windowMs });
      return next();
    }
    
    const record = rateLimitMap.get(ip);
    
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + options.windowMs;
      return next();
    }
    
    record.count += 1;
    
    if (record.count > options.max) {
      return res.status(429).json({ message: options.message });
    }
    
    next();
  };
};

module.exports = rateLimit;
