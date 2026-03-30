const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/DayTrip')
  .then(() => { console.log('CONNECTED'); process.exit(0); })
  .catch((e) => { console.error('FAILED', e.message); process.exit(1); });
