import dotenv from "dotenv";
dotenv.config();  
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = process.env.PORT || 3000;
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in the backend environment');

try {
  await connectDatabase();
  app.listen(port, () => console.log(`Social API listening on ${port}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
