
const mongoose = require('mongoose');

const allowanceTypeSchema = new mongoose.Schema({
  ls_CODE: { type: String, required: true, unique: true },
  ls_NAME: { type: String, required: true },
  ls_FinalFilePath: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('AllowanceType', allowanceTypeSchema);
