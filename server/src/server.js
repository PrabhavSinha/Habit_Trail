import { app } from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;
try {
  await connectDB();
  app.listen(port, () => console.log(`HabitTrail API listening on port ${port}`));
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
