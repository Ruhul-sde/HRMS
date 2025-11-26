
const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  ls_EmpCode: { type: String, required: true },
  ls_FromDate: { type: String, required: true },
  ls_ToDate: { type: String, required: true },
  ls_DocDate: { type: String },
  ls_NofDays: { type: String },
  ls_FromTime: { type: String },
  ls_ToTime: { type: String },
  ls_LeavTyp: { type: String, required: true },
  ls_Reason: { type: String },
  ls_Status: { type: String, default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
