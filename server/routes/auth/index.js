const express = require('express');
const loginRoutes = require('./login');
const leaveRoutes = require('./leave');
const employeeRoutes = require('./employee');
const allowanceRoutes = require('./allowance');
const outdutyRoutes = require('./outduty');
const reportsRoutes = require('./reports');

const router = express.Router();

// Use routes with proper prefixes
router.use('/', loginRoutes);
router.use('/employee', employeeRoutes);
router.use('/leave', leaveRoutes);
router.use('/allowance', allowanceRoutes);
router.use('/outduty', outdutyRoutes);
router.use('/reports', reportsRoutes);

module.exports = router;