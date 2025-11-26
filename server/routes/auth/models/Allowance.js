
const mongoose = require('mongoose');

const allowanceFileSchema = new mongoose.Schema({
  ls_FILEPATH: { type: String },
  ls_REMARKS: { type: String }
});

const allowanceDetailSchema = new mongoose.Schema({
  li_LineId: { type: Number, required: true },
  ls_EMPCODE: { type: String, required: true },
  ls_EXTYPE: { type: String, required: true },
  ls_APLYDATE: { type: String, required: true },
  ld_AMT: { type: Number, required: true },
  ls_REMARKS: { type: String },
  lst_ClsAllowenceFileDtl: [allowanceFileSchema]
});

const allowanceSchema = new mongoose.Schema({
  ls_MONTH: { type: String, required: true },
  ls_EMPCODE: { type: String, required: true },
  ls_DocEntry: { type: String, unique: true },
  ls_Status: { type: String, default: 'Pending' }, // Pending, Approved, Rejected
  lst_ClsAllowenceApplyDtl: [allowanceDetailSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-generate DocEntry before saving
allowanceSchema.pre('save', async function(next) {
  if (!this.ls_DocEntry) {
    const count = await mongoose.model('Allowance').countDocuments();
    this.ls_DocEntry = `ALW${Date.now()}${count + 1}`;
  }
  next();
});

module.exports = mongoose.model('Allowance', allowanceSchema);
