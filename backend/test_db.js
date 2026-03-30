const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
console.log("URI:", process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(() => { console.log("SUCCESS"); process.exit(0); })
  .catch((e) => { console.error("FAIL:", e); process.exit(1); });
