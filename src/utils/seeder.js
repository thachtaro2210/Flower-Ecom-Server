import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flower_ecom';

// Setup paths to find flower_data.json from root monorepo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const flowerDataPath = path.join(__dirname, '../../../flower_data.json');

// Scraped categories from flower_data.json
const categoriesData = [
  { name: 'Bó Hoa', slug: 'bo-hoa', description: 'Bó hoa tươi thiết kế sang trọng, thích hợp làm quà tặng' },
  { name: 'Lẵng Hoa', slug: 'lang-hoa', description: 'Lẵng hoa chúc mừng khai trương, sinh nhật trang trọng' },
  { name: 'Giỏ Hoa', slug: 'gio-hoa', description: 'Giỏ hoa để bàn, trang trí phòng khách rực rỡ' },
  { name: 'Kệ Hoa', slug: 'ke-hoa', description: 'Kệ hoa chúc mừng hoành tráng cho các buổi lễ khai trương' },
  { name: 'Hộp Hoa', slug: 'hop-hoa', description: 'Hộp hoa quà tặng sang trọng, mới lạ và bất ngờ' }
];

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD') // Split accented characters
    .replace(/[\u0300-\u036f]/g, '') // Remove accent marks
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9 -]/g, '') // Remove invalid characters
    .replace(/\s+/g, '-') // Replace space with dash
    .replace(/-+/g, '-') // Collapse multiple dashes
    .trim();
};

const getOccasion = (title, catName) => {
  const t = title.toLowerCase();
  const c = catName.toLowerCase();
  
  if (c.includes('kệ') || t.includes('khai trương') || t.includes('chúc mừng') || t.includes('thành công')) {
    return 'congrats';
  }
  if (t.includes('yêu') || t.includes('say') || t.includes('tình') || t.includes('hẹn hò')) {
    return 'anniversary';
  }
  if (t.includes('cưới') || t.includes('hôn') || t.includes('vu quy')) {
    return 'wedding';
  }
  if (t.includes('buồn') || t.includes('tang') || t.includes('viếng')) {
    return 'condolence';
  }
  return 'birthday'; // Default occasion
};

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Seeder: Connected to Database');

    // Clear existing database
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Seeder: Cleared existing collections');

    // Insert categories
    const createdCategories = await Category.insertMany(categoriesData);
    console.log(`Seeder: Inserted ${createdCategories.length} categories`);

    // Map Category Name to ID
    const categoryMap = {};
    createdCategories.forEach((cat) => {
      categoryMap[cat.name] = cat._id;
    });

    // Read flower_data.json
    if (!fs.existsSync(flowerDataPath)) {
      throw new Error(`flower_data.json was not found at path: ${flowerDataPath}`);
    }

    console.log('Seeder: Reading scraped flowers from flower_data.json...');
    const rawData = fs.readFileSync(flowerDataPath, 'utf-8');
    const scrapedItems = JSON.parse(rawData);

    const productsToSeed = [];
    const seenNames = new Set();

    scrapedItems.forEach((item) => {
      // De-duplicate by name
      if (seenNames.has(item.name.trim())) {
        return;
      }
      seenNames.add(item.name.trim());

      // Calculate discount %
      let discount = 0;
      if (item.originalPrice && item.originalPrice > item.price) {
        discount = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
      }

      // Set category ID
      const categoryId = categoryMap[item.categoryName];
      if (!categoryId) {
        console.log(`Seeder: Warning - Category '${item.categoryName}' not mapped. Using default.`);
      }

      // Assign occasion
      const occasion = getOccasion(item.name, item.categoryName);

      // Parse tags
      const tags = [
        item.categoryName.toLowerCase(),
        ...item.name.toLowerCase().split(' ').filter(w => w.length > 2)
      ];

      productsToSeed.push({
        name: item.name,
        slug: slugify(item.name),
        description: item.description,
        price: item.price,
        originalPrice: item.originalPrice || item.price,
        discount: discount,
        images: [item.image || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=600'],
        category: categoryId || categoryMap['Bó Hoa'],
        stock: Math.floor(Math.random() * 25) + 10, // Random stock between 10 and 35
        occasion: occasion,
        tags: Array.from(new Set(tags)), // Unique tags
      });
    });

    // Insert Products
    const createdProducts = await Product.insertMany(productsToSeed);
    console.log(`Seeder: Inserted ${createdProducts.length} unique products from flower_data.json into DB successfully!`);

    // Create a sample admin & user
    const adminUser = new User({
      name: 'Admin Flower',
      email: 'admin@flowerecom.com',
      password: 'adminpassword123',
      phone: '0987654321',
      role: 'admin',
    });

    const standardUser = new User({
      name: 'Thach Ecom',
      email: 'thach@flowerecom.com',
      password: 'userpassword123',
      phone: '0123456789',
      role: 'user',
    });

    await adminUser.save();
    await standardUser.save();
    console.log('Seeder: Created sample Admin and User accounts');

    console.log('Seeder: Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeder: Error during seeding data:', error.message || error);
    process.exit(1);
  }
};

seedData();
