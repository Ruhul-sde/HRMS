
const express = require('express');
const Leave = require('./models/Leave');
const Allowance = require('./models/Allowance');
const Employee = require('./models/Employee');
const Report = require('./models/Report');
const LeaveType = require('./models/LeaveType');

const router = express.Router();

// LEAVE REPORT
router.get('/leave-report/:empCode', async (req, res) => {
  try {
    const { empCode } = req.params;
    const { startDate, endDate, status } = req.query;

    let query = { ls_EMPCODE: empCode };
    
    if (status) query.ls_Status = status;
    if (startDate && endDate) {
      query.ls_FromDate = { $gte: startDate, $lte: endDate };
    }

    const leaves = await Leave.find(query).populate('ls_LeaveType').sort({ createdAt: -1 });
    
    const summary = {
      total: leaves.length,
      pending: leaves.filter(l => l.ls_Status === 'Pending').length,
      approved: leaves.filter(l => l.ls_Status === 'Approved').length,
      rejected: leaves.filter(l => l.ls_Status === 'Rejected').length
    };

    return res.json({
      success: true,
      message: "Leave report generated successfully",
      data: { leaves, summary }
    });
  } catch (err) {
    console.error('Error generating leave report:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to generate leave report",
      error: err.message
    });
  }
});

// ALLOWANCE REPORT
router.get('/allowance-report/:empCode', async (req, res) => {
  try {
    const { empCode } = req.params;
    const { month, year } = req.query;

    let query = { ls_EMPCODE: empCode };
    
    if (month && year) {
      query.ls_MONTH = `${year}${month.padStart(2, '0')}`;
    }

    const allowances = await Allowance.find(query).sort({ createdAt: -1 });
    
    const totalAmount = allowances.reduce((sum, allowance) => {
      return sum + allowance.lst_ClsAllowenceApplyDtl.reduce((entrySum, entry) => entrySum + entry.ld_AMT, 0);
    }, 0);

    const summary = {
      total: allowances.length,
      totalAmount,
      pending: allowances.filter(a => a.ls_Status === 'Pending').length,
      approved: allowances.filter(a => a.ls_Status === 'Approved').length
    };

    return res.json({
      success: true,
      message: "Allowance report generated successfully",
      data: { allowances, summary }
    });
  } catch (err) {
    console.error('Error generating allowance report:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to generate allowance report",
      error: err.message
    });
  }
});

// EMPLOYEE DETAILS REPORT
router.get('/employee-details/:empCode', async (req, res) => {
  try {
    const { empCode } = req.params;
    const employee = await Employee.findOne({ ls_EMPCODE: empCode });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    return res.json({
      success: true,
      message: "Employee details fetched successfully",
      data: employee
    });
  } catch (err) {
    console.error('Error fetching employee details:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee details",
      error: err.message
    });
  }
});

// ANNUAL SUMMARY REPORT
router.get('/annual-summary/:empCode', async (req, res) => {
  try {
    const { empCode } = req.params;
    const { year } = req.query;

    const currentYear = year || new Date().getFullYear().toString();
    
    // Get all leaves for the year
    const leaves = await Leave.find({ 
      ls_EMPCODE: empCode,
      ls_FromDate: { $regex: `^${currentYear}` }
    });

    // Get all allowances for the year
    const allowances = await Allowance.find({ 
      ls_EMPCODE: empCode,
      ls_MONTH: { $regex: `^${currentYear}` }
    });

    const summary = {
      year: currentYear,
      leaves: {
        total: leaves.length,
        approved: leaves.filter(l => l.ls_Status === 'Approved').length,
        pending: leaves.filter(l => l.ls_Status === 'Pending').length,
        rejected: leaves.filter(l => l.ls_Status === 'Rejected').length
      },
      allowances: {
        total: allowances.length,
        totalAmount: allowances.reduce((sum, a) => {
          return sum + a.lst_ClsAllowenceApplyDtl.reduce((s, e) => s + e.ld_AMT, 0);
        }, 0)
      }
    };

    return res.json({
      success: true,
      message: "Annual summary generated successfully",
      data: summary
    });
  } catch (err) {
    console.error('Error generating annual summary:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to generate annual summary",
      error: err.message
    });
  }
});

module.exports = router;
