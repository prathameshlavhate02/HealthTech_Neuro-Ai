const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const getFilePath = (collection) => path.join(DATA_DIR, `${collection}.json`);

const readData = (collection) => {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    // Return empty list, or seed default data for doctors
    if (collection === 'doctors') {
      const defaultDoctors = seedDoctors();
      writeData('doctors', defaultDoctors);
      return defaultDoctors;
    }
    return [];
  }
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading mock db file ${collection}:`, err);
    return [];
  }
};

const writeData = (collection, data) => {
  const filePath = getFilePath(collection);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing mock db file ${collection}:`, err);
  }
};

const seedDoctors = () => {
  return [
    {
      _id: 'doc1',
      name: 'Dr. Sarah Connor',
      email: 'sarah.connor@mediscan.ai',
      password: '$2a$10$7x2N09KCe876gXQx5sN4UOX2nZ1fGg2oFzL73U6Gj58r7gq4Y5D4e', // bcrypt hash for 'password123'
      role: 'doctor',
      specialization: 'Pulmonologist',
      experience: 12,
      hospital: 'Metro Pulmonary Clinic',
      fees: 150,
      availability: ['Monday 9:00 AM - 1:00 PM', 'Wednesday 2:00 PM - 6:00 PM', 'Friday 9:00 AM - 1:00 PM'],
      ratings: 4.8,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'doc2',
      name: 'Dr. James Carter',
      email: 'james.carter@mediscan.ai',
      password: '$2a$10$7x2N09KCe876gXQx5sN4UOX2nZ1fGg2oFzL73U6Gj58r7gq4Y5D4e',
      role: 'doctor',
      specialization: 'General Physician',
      experience: 15,
      hospital: 'City Health General Hospital',
      fees: 80,
      availability: ['Tuesday 10:00 AM - 4:00 PM', 'Thursday 10:00 AM - 4:00 PM'],
      ratings: 4.6,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'doc3',
      name: 'Dr. Elena Rostova',
      email: 'elena.rostova@mediscan.ai',
      password: '$2a$10$7x2N09KCe876gXQx5sN4UOX2nZ1fGg2oFzL73U6Gj58r7gq4Y5D4e',
      role: 'doctor',
      specialization: 'Neurologist',
      experience: 8,
      hospital: 'Neuro Care & Spine Institute',
      fees: 200,
      availability: ['Monday 2:00 PM - 6:00 PM', 'Thursday 9:00 AM - 1:00 PM'],
      ratings: 4.9,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'doc4',
      name: 'Dr. Aaron Vance',
      email: 'aaron.vance@mediscan.ai',
      password: '$2a$10$7x2N09KCe876gXQx5sN4UOX2nZ1fGg2oFzL73U6Gj58r7gq4Y5D4e',
      role: 'doctor',
      specialization: 'Cardiologist',
      experience: 18,
      hospital: 'Saint Jude Cardiovascular Center',
      fees: 250,
      availability: ['Wednesday 9:00 AM - 3:00 PM', 'Friday 2:00 PM - 6:00 PM'],
      ratings: 5.0,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'doc5',
      name: 'Dr. Priya Patel',
      email: 'priya.patel@mediscan.ai',
      password: '$2a$10$7x2N09KCe876gXQx5sN4UOX2nZ1fGg2oFzL73U6Gj58r7gq4Y5D4e',
      role: 'doctor',
      specialization: 'Gastroenterologist',
      experience: 10,
      hospital: 'Digestive Health Specialists',
      fees: 160,
      availability: ['Tuesday 2:00 PM - 6:00 PM', 'Friday 9:00 AM - 1:00 PM'],
      ratings: 4.7,
      createdAt: new Date().toISOString()
    }
  ];
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const MockDB = {
  find: (collection, query = {}) => {
    const list = readData(collection);
    return list.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  },

  findOne: (collection, query = {}) => {
    const list = readData(collection);
    return list.find(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    }) || null;
  },

  findById: (collection, id) => {
    const list = readData(collection);
    return list.find(item => item._id === id) || null;
  },

  create: (collection, data) => {
    const list = readData(collection);
    const newItem = {
      _id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    list.push(newItem);
    writeData(collection, list);
    return newItem;
  },

  findByIdAndUpdate: (collection, id, updates) => {
    const list = readData(collection);
    const index = list.findIndex(item => item._id === id);
    if (index === -1) return null;

    list[index] = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    writeData(collection, list);
    return list[index];
  },

  deleteOne: (collection, query = {}) => {
    const list = readData(collection);
    const index = list.findIndex(item => {
      for (let key in query) {
        if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
    if (index === -1) return false;
    list.splice(index, 1);
    writeData(collection, list);
    return true;
  }
};

module.exports = MockDB;
