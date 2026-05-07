// ── Mock Users (mutable, for testing auth) ────────────────────────────────────
const mockUsers = [
  { id: 1, name: 'Demo User', email: 'demo@shreeshakti.com', password: '$2a$12$demo_hashed_password', role: 'customer' },
  { id: 2, name: 'Admin User', email: 'admin@shreeshakti.com', password: '$2a$12$demo_hashed_password', role: 'admin' },
];

// ── Mock Products ─────────────────────────────────────────────────────────────
const products = [
  { 
    id: 1, 
    name: 'Royal Crimson Saree', 
    price: 12499, 
    category: 'Sarees', 
    image: '/assets/saree_model_1778095748088.png',
    description: 'Experience unparalleled luxury with our Royal Crimson Saree. Handwoven by master artisans, this piece features intricate zari work and a soft, flowing drape that flatters every silhouette. Perfect for weddings and grand festive occasions.',
    sizes: ['Standard', 'Custom Fit'],
    colors: ['#B11226', '#E8AEB7', '#D4AF37'],
    stock: 15
  },
  { 
    id: 2, 
    name: 'Blush Rose Kurti', 
    price: 4999, 
    category: 'Kurtis', 
    image: '/assets/kurti_model_1778095763402.png',
    description: 'An elegant soft pink kurti designed for minimal luxury. Made with breathable, high-quality fabric, perfect for daytime events or casual premium wear.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#E8AEB7'],
    stock: 30
  },
  { 
    id: 3, 
    name: 'Gold Fusion Dress', 
    price: 8999, 
    category: 'Western', 
    image: '/assets/western_model_1778095780004.png',
    description: 'A modern fusion western outfit in gold and cream. Blends traditional aesthetics with contemporary cuts for a standout look.',
    sizes: ['S', 'M', 'L'],
    colors: ['#D4AF37', '#F8F4F1'],
    stock: 12
  },
  { 
    id: 4, 
    name: 'Regal Festive Lehenga', 
    price: 24999, 
    category: 'Festive', 
    image: '/assets/festive_model_1778095801416.png',
    description: 'A luxurious festive lehenga in deep red and gold. Crafted for royalty with heavy embellishments and a stunning dupatta.',
    sizes: ['Custom Fit'],
    colors: ['#B11226', '#D4AF37'],
    stock: 5
  }
];

const categories = ['All', 'Sarees', 'Kurtis', 'Western', 'Festive'];

module.exports = {
  products,
  categories,
  mockUsers,
};
