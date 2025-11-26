
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  ls_EMPCODE: { type: String, required: true, unique: true },
  ls_Password: { type: String, required: true },
  ls_EMPNAME: { type: String, required: true },
  ls_Email: { type: String },
  ls_Mobile: { type: String },
  ls_BirthDate: { type: String },
  ls_Gender: { type: String },
  ls_EMPTYPE: { type: String },
  ls_Department: { type: String },
  ls_Designation: { type: String },
  ls_JoinDate: { type: String },
  ls_BrnchName: { type: String },
  ls_BrnchId: { type: String },
  ls_ManagerName: { type: String },
  ls_Manager: { type: String },
  ls_Adhar: { type: String },
  ls_PANNO: { type: String },
  ls_PFNO: { type: String },
  ls_UANNO: { type: String },
  ls_ESICNO: { type: String },
  ls_BloodGrp: { type: String },
  ls_HomeBuild: { type: String },
  ls_HomeCity: { type: String },
  ls_HomeState: { type: String },
  ls_HomeZip: { type: String },
  ls_WorkBuild: { type: String },
  ls_WorkCity: { type: String },
  ls_WorkState: { type: String },
  ls_WorkZip: { type: String },
  ls_Picture: { type: String },
  ls_FinYear: { type: String },
  ls_Company: { type: String },
  ls_CnfmDate: { type: String },
  ls_EmrgncyCnt: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
