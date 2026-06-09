const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  psychometricResults: { type: [Number], default: [] },
  likes: { type: String, default: '' },
  dislikes: { type: String, default: '' },
  testCompleted: { type: Boolean, default: false }
});

module.exports = mongoose.model('User', userSchema);