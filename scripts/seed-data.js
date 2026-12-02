// Realistic demo data for Chai & Grill. Used only by scripts/seed.js.
// Every image is a free photo from images.unsplash.com chosen to match the dish.

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

export const SETTINGS = {
  restaurantName: "Chai & Grill — Express Kitchen",
  tagline: "We Serve Passion",
  phone: "03074266555",
  // WhatsApp order confirmations go here (Branch 1 delivery line). Change it in Admin → Settings.
  whatsappNumber: "923074266555",
  deliveryCharge: 150,
  freeDeliveryAbove: 2000,
  isOpen: true,
  openingHours: "Every day, 7:00 AM – 2:00 AM",
  branches: [
    {
      name: "Branch 1",
      address: "100 Feet Road, Near IBA University, Sukkur",
      phones: ["0307-4266555"],
    },
    {
      name: "Branch 2",
      address: "Mezzanine Floor, Dolphin Tower, Minara Road, Sukkur",
      phones: ["0308-4266555", "071-5623064"],
    },
  ],
};

// Plain passwords live ONLY here; the database stores bcrypt hashes.
export const USERS = [
  {
    key: "admin",
    name: "Admin",
    email: "admin@chaiandgrill.pk",
    phone: "03001110000",
    password: "Admin@123",
    role: "admin",
  },
  {
    key: "customer",
    name: "Ahmed Khan",
    email: "customer@test.pk",
    phone: "03001234567",
    password: "Customer@123",
    role: "customer",
  },
  {
    key: "ayesha",
    name: "Ayesha Malik",
    email: "ayesha@test.pk",
    phone: "03211234567",
    password: "Customer@123",
    role: "customer",
  },
  {
    key: "bilal",
    name: "Bilal Hussain",
    email: "bilal@test.pk",
    phone: "03331234567",
    password: "Customer@123",
    role: "customer",
  },
];

export const CATEGORIES = [
  { name: "Pizza", sortOrder: 0 },
  { name: "Chai & Drinks", sortOrder: 1 },
  { name: "Paratha & Breakfast", sortOrder: 2 },
  { name: "BBQ & Grill", sortOrder: 3 },
  { name: "Karahi & Handi", sortOrder: 4 },
  { name: "Rolls & Burgers", sortOrder: 5 },
  { name: "Deals", sortOrder: 6 },
  { name: "Veggie Special", sortOrder: 7 },
  { name: "Extras", sortOrder: 8 },
];

// ── Express Kitchen menu: pizzas with sizes ─────────────────────
const PIZZA_SIZES = ["Small", "Regular", "Large", "Regular Kabab Stuffed", "Large Kabab Stuffed"];
const PIZZA_NOTE = "Stuffed crust available in Regular and Large with cheese or chicken seekh kabab.";
const PIZZA_PHOTOS = [
  photo("1565299624946-b28f40a0ae38"),
  photo("1513104890138-7c749659a591"),
  photo("1574071318508-1cdbab80d002"),
];

// [name, prices in the same order as the sizes, isHotSelling]
const PIZZA_PRICES = [
  ["Chicken Tikka Pizza", [379, 709, 1119, 1079, 1659], false],
  ["Chicken Fajita Pizza", [379, 709, 1119, 1079, 1659], false],
  ["Fajita Sicilian Pizza", [379, 709, 1119, 1079, 1659], false],
  ["Chicken Supreme Pizza", [409, 829, 1259, 1079, 1759], false],
  ["Cheese Lover Pizza", [409, 779, 1259, 1079, 1759], false],
  ["Veggie Lover Pizza", [349, 729, 1046, 1046, 1659], false],
  ["Chicken Tikka Supreme Pizza", [409, 799, 1259, 1205, 1759], false],
  ["Chicken Fajita Supreme Pizza", [409, 799, 1259, 1205, 1759], false],
  ["Cream & Cheese Pizza", [499, 1029, 1599, 1259, 1929], false],
  ["Afghani Tikka Pizza", [499, 1029, 1599, 1259, 1929], false],
  ["Arabian Ranch Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Mayo Malai Boti Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Spicy Ranch Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Behari Kabab Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Peri Peri Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Kababi Nawabi Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Tex Max Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Cloudy Max Pizza", [499, 1029, 1599, 1259, 1929], true],
  ["Dynamite Pizza", [499, 1029, 1599, 1259, 1929], true],
];

const sized = (names, prices) => names.map((name, index) => ({ name, price: prices[index] }));

const PIZZAS = [
  ...PIZZA_PRICES.map(([name, prices, hot], index) => ({
    name,
    category: "Pizza",
    price: Math.min(...prices), // lowest size price, shown as "From Rs …"
    description: PIZZA_NOTE,
    image: PIZZA_PHOTOS[index % PIZZA_PHOTOS.length],
    isPopular: hot,
    variants: sized(PIZZA_SIZES, prices),
  })),
  {
    // Crown Crust only comes stuffed.
    name: "Crown Crust Pizza",
    category: "Pizza",
    price: 1259,
    description: `Our hot-sale crown crust, served only with kabab-stuffed crust. ${PIZZA_NOTE}`,
    image: PIZZA_PHOTOS[1],
    isPopular: true,
    variants: sized(["Regular Kabab Stuffed", "Large Kabab Stuffed"], [1259, 1929]),
  },
];

const VEGGIE_SPECIAL = [
  {
    name: "Veggie Wrap",
    category: "Veggie Special",
    price: 349,
    description: "Crunchy vegetables, cheese and garlic mayo rolled in a soft tortilla.",
    image: photo("1626700051175-6818013e1d4f"),
  },
  {
    name: "Veggie Paratha Roll",
    category: "Veggie Special",
    price: 299,
    description: "Spiced vegetables and mint chutney wrapped in a flaky paratha.",
    image: photo("1561651823-34feb02250e4"),
  },
  {
    name: "Veggie Burger",
    category: "Veggie Special",
    price: 349,
    description: "Crispy vegetable patty with lettuce, tomato and our signature sauce.",
    image: photo("1571091718767-18b5b1457add"),
  },
  {
    name: "Veggie Mexican Sandwich",
    category: "Veggie Special",
    price: 449,
    description: "Toasted sandwich loaded with beans, peppers, jalapeños and melted cheese.",
    image: photo("1599974579688-8dbdd335c77f"),
  },
];

const TOPPING_SIZES = ["Small", "Regular", "Large"];
const EXTRAS = [
  {
    name: "Extra Cheese",
    category: "Extras",
    price: 99,
    description: "Extra cheese topping for your pizza — pick the size that matches your pizza.",
    image: PIZZA_PHOTOS[0],
    variants: sized(TOPPING_SIZES, [99, 129, 229]),
  },
  {
    name: "Extra Chicken",
    category: "Extras",
    price: 99,
    description: "Extra chicken topping for your pizza — pick the size that matches your pizza.",
    image: photo("1599487488170-d11ec9c172f0"),
    variants: sized(TOPPING_SIZES, [99, 129, 199]),
  },
  {
    name: "Extra Vegetable",
    category: "Extras",
    price: 49,
    description: "Extra vegetable topping for your pizza — pick the size that matches your pizza.",
    image: photo("1604908176997-125f25cc6f3d"),
    variants: sized(TOPPING_SIZES, [49, 79, 89]),
  },
  {
    name: "Dip Sauce",
    category: "Extras",
    price: 50,
    description: "Garlic mayo or spicy dip on the side.",
    image: photo("1601050690117-94f5f6fa8bd7"),
  },
];

// `category` is the category name above; seed.js swaps it for the real ObjectId.
export const MENU_ITEMS = [
  // ── Chai & Drinks ────────────────────────────────────────────
  {
    name: "Doodh Patti",
    category: "Chai & Drinks",
    price: 150,
    description: "Strong tea leaves boiled in full-cream milk until rich and caramel-brown — the dhaba classic.",
    image: photo("1544787219-7f47ccb76574"),
    isPopular: true,
  },
  {
    name: "Kashmiri Chai",
    category: "Chai & Drinks",
    price: 280,
    description: "Slow-brewed pink tea with green cardamom, finished with crushed pistachio and almonds.",
    image: photo("1564890369478-c89ca6d9cde9"),
    isPopular: true,
  },
  {
    name: "Green Tea (Kahwa)",
    category: "Chai & Drinks",
    price: 150,
    description: "Light kahwa with fresh mint, green cardamom and a squeeze of lemon. Perfect after BBQ.",
    image: photo("1627435601361-ec25f5b1d0e5"),
  },
  {
    name: "Mint Margarita",
    category: "Chai & Drinks",
    price: 350,
    description: "Fresh mint, lemon and soda blended with crushed ice. Ice-cold and zesty.",
    image: photo("1513558161293-cdaf765ed2fd"),
  },
  {
    name: "Fresh Lime Soda",
    category: "Chai & Drinks",
    price: 220,
    description: "Freshly squeezed lime with chilled soda — sweet, salted or mixed.",
    image: photo("1546171753-97d7676e4602"),
  },
  {
    name: "Lemon Iced Tea",
    category: "Chai & Drinks",
    price: 320,
    description: "House-brewed black tea over ice with lemon and a hint of mint.",
    image: photo("1556679343-c7306c1976bc"),
  },
  {
    name: "Chocolate Shake",
    category: "Chai & Drinks",
    price: 480,
    description: "Thick chocolate shake with whipped cream and chocolate drizzle.",
    image: photo("1553787499-6f9133860278"),
  },
  {
    name: "Soft Drink (345 ml)",
    category: "Chai & Drinks",
    price: 120,
    description: "Chilled can of your favourite fizzy drink.",
    image: photo("1622483767028-3f66f32aef97"),
  },

  // ── Paratha & Breakfast ──────────────────────────────────────
  {
    name: "Aloo Paratha",
    category: "Paratha & Breakfast",
    price: 220,
    description: "Crisp desi-ghee paratha stuffed with spiced potato, served with yoghurt and achar.",
    image: photo("1546833999-b9f581a1996d"),
    isPopular: true,
  },
  {
    name: "Halwa Puri",
    category: "Paratha & Breakfast",
    price: 450,
    description: "Two puffed puris with suji halwa, aloo bhujia and chana masala. Weekend breakfast sorted.",
    image: photo("1567337710282-00832b415979"),
  },
  {
    name: "Cheese Omelette with Paratha",
    category: "Paratha & Breakfast",
    price: 390,
    description: "Fluffy three-egg desi omelette with onion, tomato, green chilli and melted cheese, plus a paratha.",
    image: photo("1510693206972-df098062cb71"),
  },
  {
    name: "Anda Toast",
    category: "Paratha & Breakfast",
    price: 250,
    description: "Sunny-side-up egg on buttered toast with a sprinkle of chaat masala.",
    image: photo("1525351484163-7529414344d8"),
  },
  {
    name: "Aloo Samosa (2 pcs)",
    category: "Paratha & Breakfast",
    price: 120,
    description: "Crispy pastry filled with spiced potato and peas, served with imli chutney.",
    image: photo("1601050690597-df0568f70950"),
  },

  // ── BBQ & Grill ──────────────────────────────────────────────
  {
    name: "Chicken Tikka (Leg Piece)",
    category: "BBQ & Grill",
    price: 520,
    description: "Bone-in leg piece marinated overnight in yoghurt and tikka masala, roasted over coal.",
    image: photo("1626074353765-517a681e40be"),
    isPopular: true,
  },
  {
    name: "Seekh Kebab (4 pcs)",
    category: "BBQ & Grill",
    price: 780,
    description: "Hand-minced beef with green chilli, ginger and fresh coriander, char-grilled on skewers.",
    image: photo("1603360946369-dc9bb6258143"),
    isPopular: true,
  },
  {
    name: "Chicken Malai Boti (10 pcs)",
    category: "BBQ & Grill",
    price: 890,
    description: "Boneless chicken in a creamy cheese and cardamom marinade, grilled soft and smoky.",
    image: photo("1567188040759-fb8a883dc6d8"),
    isPopular: true,
    stock: 40,
  },
  {
    name: "Chicken Tikka Boti (10 pcs)",
    category: "BBQ & Grill",
    price: 850,
    description: "Boneless chicken cubes in red tikka masala, grilled on skewers over live coal.",
    image: photo("1599487488170-d11ec9c172f0"),
  },
  {
    name: "Chicken Shashlik Skewers (4 pcs)",
    category: "BBQ & Grill",
    price: 950,
    description: "Chicken, capsicum and onion skewers glazed with a tangy shashlik sauce.",
    image: photo("1628294895950-9805252327bc"),
    stock: 0,
  },
  {
    name: "Mutton Chops (4 pcs)",
    category: "BBQ & Grill",
    price: 1850,
    description: "Tender mutton chops marinated in raw papaya and spices, grilled until smoky.",
    image: photo("1529193591184-b1d58069ecdd"),
    stock: 8,
  },
  {
    name: "BBQ Hot Wings (6 pcs)",
    category: "BBQ & Grill",
    price: 690,
    description: "Spicy grilled chicken wings tossed in our smoky house BBQ glaze, with garlic dip.",
    image: photo("1567620832903-9fc6debc209f"),
  },
  {
    name: "Tandoori Chicken (Full)",
    category: "BBQ & Grill",
    price: 1650,
    description: "Whole chicken in tandoori masala, roasted on coal and served with naan and mint raita.",
    image: photo("1617692855027-33b14f061079"),
  },

  // ── Karahi & Handi ───────────────────────────────────────────
  {
    name: "Chicken Karahi (Half)",
    category: "Karahi & Handi",
    price: 1450,
    description: "Fresh chicken cooked in a wok with tomatoes, ginger, green chilli and black pepper. Serves 2.",
    image: photo("1596797038530-2c107229654b"),
    isPopular: true,
    stock: 20,
  },
  {
    name: "Chicken Karahi (Full)",
    category: "Karahi & Handi",
    price: 2650,
    description: "Our signature tomato-and-ginger karahi, made to order for the whole table. Serves 4.",
    image: photo("1505253758473-96b7015fcd40"),
    stock: 12,
  },
  {
    name: "Mutton Karahi (Half)",
    category: "Karahi & Handi",
    price: 2700,
    description: "Tender mutton cooked in desi ghee with tomatoes and spices. Served on weekends only.",
    image: photo("1631292784640-2b24be784d5d"),
    isAvailable: false,
  },
  {
    name: "Chicken Makhni Handi (Half)",
    category: "Karahi & Handi",
    price: 1550,
    description: "Boneless chicken in a buttery tomato and cream gravy, slow-cooked in a clay handi.",
    image: photo("1606471191009-63994c53433b"),
  },
  {
    name: "Chicken White Handi (Half)",
    category: "Karahi & Handi",
    price: 1600,
    description: "Mild and creamy boneless chicken handi with yoghurt, cream and white pepper.",
    image: photo("1574653853027-5382a3d23a15"),
  },
  {
    name: "Chicken Biryani",
    category: "Karahi & Handi",
    price: 480,
    description: "Fragrant basmati layered with spicy chicken masala, served with raita and salad.",
    image: photo("1631515243349-e0cb75fb8d3a"),
    isPopular: true,
  },

  // ── Rolls & Burgers ──────────────────────────────────────────
  {
    name: "Malai Boti Roll",
    category: "Rolls & Burgers",
    price: 480,
    description: "Creamy malai boti, onions and mint chutney wrapped in a flaky paratha.",
    image: photo("1626700051175-6818013e1d4f"),
    isPopular: true,
    stock: 30,
  },
  {
    name: "Chicken Shawarma Roll",
    category: "Rolls & Burgers",
    price: 420,
    description: "Grilled chicken, garlic sauce, pickles and fries rolled in soft pita bread.",
    image: photo("1529006557810-274b9b2fc783"),
  },
  {
    name: "Zinger Burger",
    category: "Rolls & Burgers",
    price: 650,
    description: "Crispy spicy fried chicken fillet with lettuce and our signature mayo in a toasted bun.",
    image: photo("1606755962773-d324e0a13086"),
    isPopular: true,
  },
  {
    name: "Classic Beef Burger",
    category: "Rolls & Burgers",
    price: 790,
    description: "Flame-grilled beef patty, cheddar, lettuce, tomato and house sauce.",
    image: photo("1568901346375-23c9450c58cd"),
  },
  {
    name: "Double Smash Burger",
    category: "Rolls & Burgers",
    price: 1090,
    description: "Two smashed beef patties, double cheese, caramelised onions and pickles.",
    image: photo("1572802419224-296b0aeee0d9"),
  },
  {
    name: "Loaded Masala Fries",
    category: "Rolls & Burgers",
    price: 520,
    description: "Crispy fries tossed in chaat masala, topped with cheese sauce and herbs.",
    image: photo("1573080496219-bb080dd4f877"),
  },
  {
    name: "Fries (Regular)",
    category: "Rolls & Burgers",
    price: 280,
    description: "Golden, crispy and lightly salted.",
    image: photo("1630384060421-cb20d0e0649d"),
  },

  // ── Deals ────────────────────────────────────────────────────
  {
    name: "Family BBQ Deal",
    category: "Deals",
    price: 3999,
    description: "A full BBQ spread for 4–5 people, straight off the coals.",
    image: photo("1555939594-58d7cb561ad1"),
    isDeal: true,
    isPopular: true,
    dealIncludes: [
      "4 × Chicken Tikka (Leg Piece)",
      "8 × Seekh Kebab",
      "10 × Chicken Malai Boti",
      "6 × Roghni Naan",
      "Mint raita & fresh salad",
      "1.5 L Soft Drink",
    ],
  },
  {
    name: "Chai + 2 Paratha Breakfast Deal",
    category: "Deals",
    price: 499,
    description: "The perfect desi breakfast for one — served 7 AM to 12 PM.",
    image: photo("1619581073186-5b4ae1b0caad"),
    isDeal: true,
    dealIncludes: ["1 × Doodh Patti", "2 × Aloo Paratha", "Fresh yoghurt & achar"],
  },
  {
    name: "Karahi Feast for 4",
    category: "Deals",
    price: 3299,
    description: "Our full chicken karahi with fresh naan and sides for the whole family.",
    image: photo("1565557623262-b51c2513a641"),
    isDeal: true,
    dealIncludes: ["1 × Chicken Karahi (Full)", "4 × Roghni Naan", "Raita & salad", "1.5 L Soft Drink"],
  },
  {
    name: "Zinger Combo Deal",
    category: "Deals",
    price: 899,
    description: "Burger, fries and a cold drink — save Rs 151.",
    image: photo("1594212699903-ec8a3eca50f5"),
    isDeal: true,
    dealIncludes: ["1 × Zinger Burger", "1 × Fries (Regular)", "1 × Soft Drink (345 ml)"],
  },

  // ── Express Kitchen additions ────────────────────────────────
  ...PIZZAS,
  ...VEGGIE_SPECIAL,
  ...EXTRAS,
];

// 8 sample orders across every status, spread over the last 7 days,
// so the admin dashboard and orders board have real numbers straight away.
const DAY = 24 * 60;
export const SAMPLE_ORDERS = [
  {
    user: "customer",
    minutesAgo: 6 * DAY + 180,
    status: "DELIVERED",
    paymentMethod: "COD",
    items: [["Family BBQ Deal", 1], ["Mint Margarita", 2]],
    address: "House 45-B, Block C, Johar Town",
    streetAddress: "Street 12, near Emporium Mall",
    notes: "Please bring extra raita",
  },
  {
    user: "ayesha",
    minutesAgo: 5 * DAY + 90,
    status: "DELIVERED",
    paymentMethod: "ONLINE",
    items: [["Chicken Karahi (Full)", 1], ["Soft Drink (345 ml)", 4]],
    address: "Flat 7, Askari Tower 2",
    streetAddress: "Main Boulevard, opposite Gulberg Galleria",
    notes: "",
  },
  {
    user: "customer",
    minutesAgo: 4 * DAY + 300,
    status: "CANCELLED",
    paymentMethod: "COD",
    items: [["Zinger Combo Deal", 2]],
    address: "House 45-B, Block C, Johar Town",
    streetAddress: "Street 12, near Emporium Mall",
    notes: "",
  },
  {
    user: "bilal",
    minutesAgo: 3 * DAY + 60,
    status: "DELIVERED",
    paymentMethod: "COD",
    items: [["Chicken Tikka (Leg Piece)", 2], ["Seekh Kebab (4 pcs)", 1], ["Doodh Patti", 2]],
    address: "House 210, Sector B, Bahria Town",
    streetAddress: "Jasmine Block, near Grand Mosque",
    notes: "Call when outside, the bell is broken",
  },
  {
    user: "customer",
    minutesAgo: 2 * DAY + 240,
    status: "DELIVERED",
    paymentMethod: "ONLINE",
    items: [["Malai Boti Roll", 3], ["Loaded Masala Fries", 1], ["Soft Drink (345 ml)", 3]],
    address: "House 45-B, Block C, Johar Town",
    streetAddress: "Street 12, near Emporium Mall",
    notes: "",
  },
  {
    user: "ayesha",
    minutesAgo: 70,
    status: "OUT_FOR_DELIVERY",
    paymentMethod: "COD",
    items: [["Chicken Karahi (Half)", 1], ["Chicken Biryani", 2], ["Kashmiri Chai", 2]],
    address: "Flat 7, Askari Tower 2",
    streetAddress: "Main Boulevard, opposite Gulberg Galleria",
    notes: "Less spicy please",
  },
  {
    user: "bilal",
    minutesAgo: 35,
    status: "PREPARING",
    paymentMethod: "ONLINE",
    items: [["Zinger Burger", 2], ["Fries (Regular)", 1], ["Lemon Iced Tea", 2]],
    address: "House 210, Sector B, Bahria Town",
    streetAddress: "Jasmine Block, near Grand Mosque",
    notes: "",
  },
  {
    user: "customer",
    minutesAgo: 8,
    status: "RECEIVED",
    paymentMethod: "COD",
    items: [["Chai + 2 Paratha Breakfast Deal", 1], ["Doodh Patti", 1], ["Aloo Samosa (2 pcs)", 2]],
    address: "House 45-B, Block C, Johar Town",
    streetAddress: "Street 12, near Emporium Mall",
    notes: "Extra hot chai please",
  },
];

// Items already in the demo customer's cart, to show that the cart is saved in the database.
export const DEMO_CART = [
  ["Seekh Kebab (4 pcs)", 1],
  ["Kashmiri Chai", 2],
];
