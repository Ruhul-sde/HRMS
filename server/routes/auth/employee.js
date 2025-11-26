
const express = require('express');
const Employee = require('./models/Employee');

const router = express.Router();

// Get Employee Profile
router.get('/employee-profile', async (req, res) => {
  const { empCode } = req.query;

  if (!empCode) {
    return res.status(400).json({
      success: false,
      message: 'Employee code is required'
    });
  }

  try {
    const employee = await Employee.findOne({ ls_EMPCODE: empCode }).select('-ls_Password');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    return res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Error fetching employee profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch employee profile'
    });
  }
});

module.exports = router;
