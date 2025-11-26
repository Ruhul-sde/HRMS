
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Employee = require('./models/Employee');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { ls_EmpCode, ls_Password } = req.body;

  if (!ls_EmpCode || !ls_Password) {
    return res.status(400).json({
      success: false,
      message: 'Employee code and password are required'
    });
  }

  try {
    const employee = await Employee.findOne({ ls_EMPCODE: ls_EmpCode });

    if (!employee) {
      return res.status(401).json({
        success: false,
        message: 'Invalid employee code or password'
      });
    }

    const isMatch = await bcrypt.compare(ls_Password, employee.ls_Password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid employee code or password'
      });
    }

    const token = jwt.sign(
      { empCode: employee.ls_EMPCODE },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const employeeData = employee.toObject();
    delete employeeData.ls_Password;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: employeeData
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
});

module.exports = router;
