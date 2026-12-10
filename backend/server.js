import 'dotenv/config';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

const PORT = Number(process.env.PORT) || 5000;
const app = createApp(process.env.CLIENT_ORIGIN);

connectDB(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SplitFair API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
