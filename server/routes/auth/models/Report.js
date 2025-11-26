
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportType: { 
    type: String, 
    required: true,
    enum: ['Leave', 'Allowance', 'Loan', 'Attendance', 'Annual', 'Employee', 'PayStructure', 'FullFinal']
  },
  ls_EMPCODE: { type: String, required: true },
  reportData: { type: mongoose.Schema.Types.Mixed },
  filters: { type: mongoose.Schema.Types.Mixed },
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
