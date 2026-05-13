require('dotenv').config();
const mongoose = require('mongoose');
const Club = require('./src/models/Club');

const updateClubs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for update...');

    // Define the updates for existing clubs
    // Note: ananya_logo.jpg extension corrected
    const updates = [
      { name: 'Srijan', logo: 'srijan_logo.png', insta: '@srijan_arts' },
      { name: 'Ananya', logo: 'ananya_logo.jpg', insta: '@ananya_lit' },
      { name: 'Mechnext', logo: 'mechnext_logo.png', insta: '@mechnext_robo' },
      { name: 'IEEE', logo: 'ieee_logo.jpg', insta: '@ieee_branch' }
    ];

    for (const item of updates) {
      // Find the club by name and update its details
      const updatedClub = await Club.findOneAndUpdate(
        { name: item.name },
        {
          logoUrl: `http://localhost:5000/uploads/${item.logo}`,
          instagramHandle: item.insta
        },
        { new: true }
      );

      if (updatedClub) {
        console.log(`✅ Updated ${item.name} with logo: ${item.logo}`);
      } else {
        console.log(`⚠️ Club "${item.name}" not found in database. Skipping.`);
      }
    }

    console.log('--- Update Process Finished ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ Update failed:', error);
    process.exit(1);
  }
};

updateClubs();
