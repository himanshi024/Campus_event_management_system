require('dotenv').config();
const mongoose = require('mongoose');
const Club = require('./src/models/Club');

const seedClubs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    const clubs = [
      { name: 'Srijan', description: 'The official creative and arts club.', contactEmail: 'srijan@univ.edu' },
      { name: 'Ananya', description: 'The premier literature and debate society.', contactEmail: 'ananya@univ.edu' },
      { name: 'Mechnext', description: 'Robotics and Mechanical Engineering club.', contactEmail: 'mechnext@univ.edu' },
      { name: 'IEEE', description: 'Institute of Electrical and Electronics Engineers Student Branch.', contactEmail: 'ieee@univ.edu' }
    ];

    // Clear existing to avoid duplicates if run twice
    await Club.deleteMany();
    await Club.insertMany(clubs);

    console.log('Successfully seeded 4 clubs into the database!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding clubs:', error);
    process.exit(1);
  }
};

seedClubs();
