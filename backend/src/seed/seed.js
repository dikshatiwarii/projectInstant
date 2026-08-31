require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Booking = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const Customer = require('../models/Customer');
const User = require('../models/User');

// ─── Seed Data ────────────────────────────────────────────────────────────────

const firstNames = ['James', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'William', 'Sophia', 'Benjamin', 'Isabella', 'Lucas', 'Mia', 'Henry', 'Charlotte', 'Alexander', 'Amelia', 'Michael', 'Harper', 'Ethan', 'Evelyn', 'Daniel', 'Abigail', 'Matthew', 'Emily', 'Aiden', 'Elizabeth', 'Joseph', 'Mila', 'Jackson', 'Ella', 'Samuel', 'Avery', 'Sebastian', 'Sofia', 'David', 'Camila', 'Carter', 'Aria', 'Wyatt', 'Scarlett', 'John', 'Victoria', 'Owen', 'Madison', 'Dylan', 'Luna', 'Luke', 'Grace', 'Gabriel', 'Chloe'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'];

const carMakes = ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes', 'Audi', 'Nissan', 'Chevrolet', 'Hyundai', 'Kia', 'Volkswagen', 'Subaru', 'Mazda', 'Jeep', 'Ram', 'Tesla', 'Lexus', 'Volvo'];
const carModels = {
  Toyota: ['Camry', 'Corolla', 'RAV4', 'Highlander', 'Prius', 'Tacoma', 'Land Cruiser'],
  Honda: ['Civic', 'Accord', 'CR-V', 'Pilot', 'HR-V', 'Odyssey', 'Fit'],
  Ford: ['F-150', 'Mustang', 'Explorer', 'Escape', 'Edge', 'Fusion', 'Ranger'],
  BMW: ['3 Series', '5 Series', 'X3', 'X5', '7 Series', 'M3', 'X1'],
  Mercedes: ['C-Class', 'E-Class', 'GLE', 'GLC', 'S-Class', 'A-Class', 'CLA'],
  Audi: ['A4', 'Q5', 'A6', 'Q7', 'A3', 'Q3', 'RS6'],
  Nissan: ['Altima', 'Sentra', 'Rogue', 'Pathfinder', 'Frontier', 'Murano', 'Kicks'],
  Chevrolet: ['Silverado', 'Equinox', 'Tahoe', 'Malibu', 'Traverse', 'Colorado', 'Camaro'],
  Hyundai: ['Elantra', 'Sonata', 'Tucson', 'Santa Fe', 'Kona', 'Palisade', 'Ioniq'],
  Kia: ['Optima', 'Sportage', 'Sorento', 'Soul', 'Telluride', 'Forte', 'Stinger'],
  Volkswagen: ['Jetta', 'Passat', 'Tiguan', 'Atlas', 'Golf', 'ID.4', 'Taos'],
  Subaru: ['Outback', 'Forester', 'Impreza', 'Legacy', 'Crosstrek', 'Ascent', 'WRX'],
  Mazda: ['CX-5', 'Mazda3', 'CX-9', 'Mazda6', 'CX-30', 'MX-5 Miata'],
  Jeep: ['Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass', 'Renegade', 'Gladiator'],
  Ram: ['1500', '2500', 'ProMaster', 'Dakota'],
  Tesla: ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck'],
  Lexus: ['RX', 'ES', 'GX', 'NX', 'IS', 'UX', 'LS'],
  Volvo: ['XC90', 'XC60', 'S60', 'V60', 'XC40', 'S90'],
};
const colors = ['White', 'Black', 'Silver', 'Gray', 'Blue', 'Red', 'Green', 'Brown', 'Gold', 'Orange'];

const services = [
  { name: 'Oil Change', category: 'Maintenance', baseAmount: 49 },
  { name: 'Brake Pad Replacement', category: 'Repair', baseAmount: 149 },
  { name: 'Engine Diagnostics', category: 'Diagnostics', baseAmount: 89 },
  { name: 'Tire Rotation', category: 'Tyres & Wheels', baseAmount: 39 },
  { name: 'AC Service & Recharge', category: 'AC & Cooling', baseAmount: 119 },
  { name: 'Battery Replacement', category: 'Electrical', baseAmount: 179 },
  { name: 'Wheel Alignment', category: 'Tyres & Wheels', baseAmount: 79 },
  { name: 'Transmission Service', category: 'Repair', baseAmount: 249 },
  { name: 'Coolant Flush', category: 'Maintenance', baseAmount: 89 },
  { name: 'Spark Plug Replacement', category: 'Maintenance', baseAmount: 129 },
  { name: 'Brake Fluid Flush', category: 'Maintenance', baseAmount: 79 },
  { name: 'Power Steering Service', category: 'Repair', baseAmount: 99 },
  { name: 'Timing Belt Replacement', category: 'Repair', baseAmount: 399 },
  { name: 'Suspension Check', category: 'Diagnostics', baseAmount: 69 },
  { name: 'Flat Tire Repair', category: 'Tyres & Wheels', baseAmount: 29 },
  { name: 'AC Compressor Replacement', category: 'AC & Cooling', baseAmount: 599 },
  { name: 'Alternator Replacement', category: 'Electrical', baseAmount: 329 },
  { name: 'Fuel System Cleaning', category: 'Maintenance', baseAmount: 109 },
  { name: 'Exhaust System Repair', category: 'Repair', baseAmount: 199 },
  { name: 'Windshield Wiper Replacement', category: 'Maintenance', baseAmount: 39 },
];

const statuses = ['pending', 'assigned', 'on_the_way', 'in_progress', 'completed', 'cancelled'];
const statusWeights = [0.08, 0.05, 0.04, 0.06, 0.65, 0.12]; // realistic distribution

const australianAddresses = [
  '12 George St, Sydney NSW 2000', '45 Pitt St, Sydney NSW 2000', '78 Kent St, Sydney NSW 2000',
  '23 Collins St, Melbourne VIC 3000', '56 Swanston St, Melbourne VIC 3000', '89 Bourke St, Melbourne VIC 3000',
  '15 Queen St, Brisbane QLD 4000', '34 Elizabeth St, Brisbane QLD 4000', '67 Ann St, Brisbane QLD 4000',
  '11 King William St, Adelaide SA 5000', '28 Grenfell St, Adelaide SA 5000',
  '5 St Georges Terrace, Perth WA 6000', '19 Murray St, Perth WA 6000',
  '100 Liverpool St, Sydney NSW 2000', '200 Pitt St, Sydney NSW 2000',
  '35 Market St, Sydney NSW 2000', '88 Sussex St, Sydney NSW 2000',
  '42 William St, Melbourne VIC 3000', '75 La Trobe St, Melbourne VIC 3000',
];

const mechanicSpecializations = ['Maintenance', 'Repair', 'Diagnostics', 'Electrical', 'Tyres & Wheels', 'AC & Cooling', 'Body Work'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => +(Math.random() * (max - min) + min).toFixed(1);
const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randItems = (arr, n) => [...arr].sort(() => 0.5 - Math.random()).slice(0, n);

function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generatePlate() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return `${randItem(letters)}${randItem(letters)}${randItem(letters)}-${rand(100, 999)}`;
}

function generatePhone() {
  return `04${rand(10, 99)} ${rand(100, 999)} ${rand(100, 999)}`;
}

// ─── Main Seed ────────────────────────────────────────────────────────────────

async function seed(disconnectAfter = true) {
  console.log('🌱 Starting database seed...');

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  }

  // Clear existing data
  await Promise.all([
    Booking.deleteMany({}),
    Mechanic.deleteMany({}),
    Customer.deleteMany({}),
    User.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Create Admin Users ──
  const users = await User.create([
    { name: 'Admin User', email: 'admin@instantmechanic.com', password: 'admin123', role: 'admin' },
    { name: 'Operations Manager', email: 'ops@instantmechanic.com', password: 'ops123', role: 'operations' },
    { name: 'Viewer User', email: 'viewer@instantmechanic.com', password: 'viewer123', role: 'viewer' },
  ]);
  console.log(`✅ Created ${users.length} users`);

  // ── Create Mechanics (25) ──
  const mechanicData = Array.from({ length: 25 }, (_, i) => {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[(i + 10) % lastNames.length];
    const specs = randItems(mechanicSpecializations, rand(1, 3));
    return {
      name: `${firstName} ${lastName}`,
      email: `mechanic${i + 1}@instantmechanic.com`,
      phone: generatePhone(),
      specializations: specs,
      status: i < 10 ? 'available' : i < 18 ? 'busy' : 'offline',
      jobsCompleted: rand(20, 350),
      rating: randFloat(3.8, 5.0),
      totalRatings: rand(15, 300),
      yearsExperience: rand(1, 15),
      certifications: randItems(['ASE Certified', 'Bosch Certified', 'Toyota Certified', 'BMW Specialist', 'EV Certified', 'AC Certified'], rand(1, 3)),
      bio: `Experienced mechanic specializing in ${specs.join(', ')}. ${rand(1, 15)} years in the industry.`,
      joinedAt: randomDate(new Date('2020-01-01'), new Date('2023-12-31')),
      isActive: true,
    };
  });

  const mechanics = await Mechanic.create(mechanicData);
  console.log(`✅ Created ${mechanics.length} mechanics`);

  // ── Create Customers (55) ──
  const customerData = Array.from({ length: 55 }, (_, i) => {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];
    const make = randItem(carMakes);
    const models = carModels[make];
    const vehicleCount = rand(1, 3);
    const vehicles = Array.from({ length: vehicleCount }, () => ({
      make,
      model: randItem(models),
      year: rand(2010, 2024),
      plate: generatePlate(),
      color: randItem(colors),
    }));
    const spent = rand(0, 5000);
    const tier =
      spent >= 2000 ? 'platinum' : spent >= 1000 ? 'gold' : spent >= 500 ? 'silver' : 'bronze';

    return {
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@gmail.com`,
      phone: generatePhone(),
      vehicles,
      address: randItem(australianAddresses),
      totalBookings: rand(0, 30),
      completedBookings: rand(0, 25),
      cancelledBookings: rand(0, 3),
      totalSpent: spent,
      membershipTier: tier,
      isActive: true,
      createdAt: randomDate(new Date('2021-01-01'), new Date()),
      lastBookingAt: randomDate(new Date('2023-01-01'), new Date()),
    };
  });

  const customers = await Customer.create(customerData);
  console.log(`✅ Created ${customers.length} customers`);

  // ── Create Bookings (520) ──
  const bookingData = [];
  const now = new Date();
  const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

  for (let i = 0; i < 520; i++) {
    const customer = randItem(customers);
    const vehicle = randItem(customer.vehicles);
    const service = randItem(services);
    const status = weightedRandom(statuses, statusWeights);
    const mechanic = status !== 'pending' && status !== 'cancelled' ? randItem(mechanics) : null;

    const scheduledAt = randomDate(oneYearAgo, new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
    const createdAt = new Date(scheduledAt.getTime() - rand(1, 48) * 60 * 60 * 1000);

    const variance = rand(-20, 50);
    const amount = +(service.baseAmount + variance).toFixed(2);

    const statusHistory = [{ status: 'pending', changedAt: createdAt, changedBy: 'system' }];
    if (['assigned', 'on_the_way', 'in_progress', 'completed'].includes(status)) {
      statusHistory.push({ status: 'assigned', changedAt: new Date(createdAt.getTime() + rand(5, 30) * 60 * 1000), changedBy: 'operations' });
    }
    if (['on_the_way', 'in_progress', 'completed'].includes(status)) {
      statusHistory.push({ status: 'on_the_way', changedAt: new Date(scheduledAt.getTime() - rand(10, 30) * 60 * 1000), changedBy: 'system' });
    }
    if (['in_progress', 'completed'].includes(status)) {
      statusHistory.push({ status: 'in_progress', changedAt: scheduledAt, changedBy: 'system' });
    }
    if (status === 'completed') {
      statusHistory.push({ status: 'completed', changedAt: new Date(scheduledAt.getTime() + rand(30, 120) * 60 * 1000), changedBy: 'mechanic' });
    }
    if (status === 'cancelled') {
      statusHistory.push({ status: 'cancelled', changedAt: new Date(createdAt.getTime() + rand(1, 24) * 60 * 60 * 1000), changedBy: 'customer' });
    }

    bookingData.push({
      bookingId: `BK-${String(100000 + i).padStart(6, '0')}`,
      customer: customer._id,
      vehicle: {
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        plate: vehicle.plate,
        color: vehicle.color,
      },
      service: service.name,
      category: service.category,
      mechanic: mechanic ? mechanic._id : null,
      status,
      amount,
      scheduledAt,
      completedAt: status === 'completed' ? new Date(scheduledAt.getTime() + rand(30, 120) * 60 * 1000) : null,
      notes: rand(0, 3) > 1 ? `Customer notes: ${randItem(['Check for unusual noises', 'Car vibrates at high speed', 'Engine warning light on', 'Scheduled maintenance', 'Squeaking brakes', 'AC not cooling properly'])}` : '',
      address: randItem(australianAddresses),
      paymentStatus: status === 'completed' ? 'paid' : status === 'cancelled' ? 'refunded' : 'pending',
      paymentMethod: randItem(['card', 'cash', 'bank_transfer']),
      rating: status === 'completed' ? rand(3, 5) : null,
      statusHistory,
      createdAt,
      updatedAt: new Date(scheduledAt.getTime() + rand(0, 120) * 60 * 1000),
    });
  }

  // Insert in batches
  const batchSize = 100;
  for (let i = 0; i < bookingData.length; i += batchSize) {
    await Booking.insertMany(bookingData.slice(i, i + batchSize));
    process.stdout.write(`\r✅ Inserted ${Math.min(i + batchSize, bookingData.length)}/${bookingData.length} bookings`);
  }
  console.log('\n');

  // Update mechanic currentBooking for busy ones
  const busyMechanics = mechanics.filter((m) => m.status === 'busy');
  const activeBookings = await Booking.find({ status: { $in: ['assigned', 'on_the_way', 'in_progress'] } }).limit(busyMechanics.length);

  for (let i = 0; i < busyMechanics.length && i < activeBookings.length; i++) {
    await Mechanic.findByIdAndUpdate(busyMechanics[i]._id, {
      currentBooking: activeBookings[i]._id,
    });
    await Booking.findByIdAndUpdate(activeBookings[i]._id, {
      mechanic: busyMechanics[i]._id,
    });
  }

  console.log('🎉 Database seeded successfully!');
  console.log('\n📋 Admin Credentials:');
  console.log('   Admin:      admin@instantmechanic.com / admin123');
  console.log('   Operations: ops@instantmechanic.com / ops123');
  console.log('   Viewer:     viewer@instantmechanic.com / viewer123');

  if (disconnectAfter) {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

if (require.main === module) {
  seed(true).catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
  });
}

module.exports = seed;
