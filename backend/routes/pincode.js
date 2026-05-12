const express = require('express');
const router = express.Router();
const supabase = require('../supabase');

// Valid PIN code ranges for major Indian cities (simplified)
const SERVICEABLE_STATES = {
  '38': 'Gujarat', '40': 'Maharashtra', '11': 'Delhi', '56': 'Karnataka',
  '50': 'Telangana', '60': 'Tamil Nadu', '70': 'West Bengal', '30': 'Rajasthan',
  '20': 'Uttar Pradesh', '22': 'Madhya Pradesh', '49': 'Goa',
};

const METRO_PINS = ['380001','400001','110001','560001','500001','600001','700001','302001','208001','400002','380002'];

// ── GET /api/pincode/:pin ──────────────────────────────────────────────────────
router.get('/:pin', async (req, res) => {
  const { pin } = req.params;

  // Validation
  if (!/^\d{6}$/.test(pin)) return res.status(400).json({ message: 'Invalid pincode format. Must be 6 digits.' });
  if (pin[0] === '0') return res.status(200).json({ available: false, pin, message: 'Delivery not available for this area.' });

  const prefix2 = pin.slice(0, 2);
  const state = SERVICEABLE_STATES[prefix2];
  const isMetro = METRO_PINS.includes(pin);
  const available = !!state;

  if (!available) {
    return res.json({ available: false, pin, message: 'Delivery not available for this pincode.' });
  }

  // Calculate delivery date
  const today = new Date();
  const days = isMetro ? 3 : Math.floor(Math.random() * 3) + 4; // 3 days metro, 4-6 others
  const deliveryDate = new Date(today);
  deliveryDate.setDate(today.getDate() + days);

  // Skip Sundays
  if (deliveryDate.getDay() === 0) deliveryDate.setDate(deliveryDate.getDate() + 1);

  const dateStr = deliveryDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  res.json({
    available: true,
    pin,
    state,
    city: isMetro ? 'Metro Area' : state,
    deliveryDate: dateStr,
    deliveryDays: days,
    cod: true,
    freeShipping: true,
    express: isMetro,
    expressDelivery: isMetro ? (() => {
      const exp = new Date(today);
      exp.setDate(today.getDate() + 2);
      return exp.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    })() : null,
  });
});

module.exports = router;
