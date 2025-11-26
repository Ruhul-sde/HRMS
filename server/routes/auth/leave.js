
const express = require('express');
const LeaveType = require('./models/LeaveType');
const Leave = require('./models/Leave');

const router = express.Router();

// Get Leave Types with pending count for employee
router.get('/leave-types', async (req, res) => {
  try {
    const { ls_EmpCode } = req.query;
    const leaveTypes = await LeaveType.find({});
    
    if (ls_EmpCode) {
      // Get pending leaves count for each leave type
      const leaveTypesWithPending = await Promise.all(
        leaveTypes.map(async (type) => {
          const pendingCount = await Leave.countDocuments({
            ls_EmpCode,
            ls_LeavTyp: type.code,
            ls_Status: 'Pending'
          });
          
          return {
            code: type.code,
            name: type.name,
            description: type.description,
            pendingCount
          };
        })
      );
      
      return res.json({
        success: true,
        message: 'Leave types fetched successfully',
        leaveTypes: leaveTypesWithPending
      });
    }
    
    return res.json({
      success: true,
      message: 'Leave types fetched successfully',
      leaveTypes: leaveTypes.map(type => ({
        code: type.code,
        name: type.name,
        description: type.description,
        pendingCount: 0
      }))
    });
  } catch (error) {
    console.error('Error fetching leave types:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch leave types'
    });
  }
});

// Apply Leave
router.post('/apply-leave', async (req, res) => {
  try {
    const {
      ls_EmpCode,
      ls_FromDate,
      ls_ToDate,
      ls_DocDate,
      ls_NofDays,
      ls_FromTime,
      ls_ToTime,
      ls_LeavTyp,
      ls_Reason
    } = req.body;

    // Validate required fields
    if (!ls_EmpCode || !ls_FromDate || !ls_ToDate || !ls_LeavTyp) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: Employee Code, From Date, To Date, Leave Type'
      });
    }

    // Check if leave type exists
    const leaveType = await LeaveType.findOne({ code: ls_LeavTyp });
    if (!leaveType) {
      return res.status(400).json({
        success: false,
        message: 'Invalid leave type'
      });
    }

    // Create new leave application
    const newLeave = new Leave({
      ls_EmpCode,
      ls_FromDate,
      ls_ToDate,
      ls_DocDate: ls_DocDate || new Date().toISOString().split('T')[0].replace(/-/g, ''),
      ls_NofDays: ls_NofDays || '1',
      ls_FromTime: ls_FromTime || '',
      ls_ToTime: ls_ToTime || '',
      ls_LeavTyp,
      ls_Reason: ls_Reason || '',
      ls_Status: 'Pending'
    });

    await newLeave.save();

    return res.json({
      success: true,
      message: 'Leave applied successfully',
      data: {
        leaveId: newLeave._id,
        leaveType: leaveType.name,
        fromDate: newLeave.ls_FromDate,
        toDate: newLeave.ls_ToDate,
        numDays: newLeave.ls_NofDays,
        status: newLeave.ls_Status
      }
    });
  } catch (error) {
    console.error('Error applying leave:', error);
    return res.status(500).json({
      success: false,
      message: 'Leave application failed',
      error: error.message
    });
  }
});

// Leave History
router.get('/leave-history', async (req, res) => {
  const { ls_EmpCode, ls_Status } = req.query;

  if (!ls_EmpCode) {
    return res.status(400).json({
      success: false,
      message: 'Employee code is required'
    });
  }

  try {
    const query = { ls_EmpCode };
    if (ls_Status && ls_Status !== 'ALL') {
      query.ls_Status = ls_Status;
    }

    const leaves = await Leave.find(query).sort({ createdAt: -1 });
    
    // Populate leave type names
    const leaveTypesMap = {};
    const leaveTypes = await LeaveType.find({});
    leaveTypes.forEach(type => {
      leaveTypesMap[type.code] = type.name;
    });

    const history = leaves.map(leave => ({
      id: leave._id,
      leaveType: leave.ls_LeavTyp,
      leaveName: leaveTypesMap[leave.ls_LeavTyp] || leave.ls_LeavTyp,
      fromDate: leave.ls_FromDate,
      toDate: leave.ls_ToDate,
      numDays: leave.ls_NofDays,
      fromTime: leave.ls_FromTime,
      toTime: leave.ls_ToTime,
      reason: leave.ls_Reason,
      status: leave.ls_Status,
      appliedDate: leave.createdAt,
      docDate: leave.ls_DocDate
    }));

    return res.json({
      success: true,
      message: 'Leave history fetched successfully',
      leaveHistory: history,
      total: history.length
    });
  } catch (error) {
    console.error('Error fetching leave history:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch leave history'
    });
  }
});

// Pending Leaves
router.get('/pending-leaves', async (req, res) => {
  const { ls_EmpCode } = req.query;

  if (!ls_EmpCode) {
    return res.status(400).json({
      success: false,
      message: 'Employee code is required'
    });
  }

  try {
    const pendingLeaves = await Leave.find({
      ls_EmpCode,
      ls_Status: 'Pending'
    }).sort({ createdAt: -1 });

    // Populate leave type names
    const leaveTypesMap = {};
    const leaveTypes = await LeaveType.find({});
    leaveTypes.forEach(type => {
      leaveTypesMap[type.code] = type.name;
    });

    const formatted = pendingLeaves.map(leave => ({
      id: leave._id,
      leaveType: leave.ls_LeavTyp,
      leaveName: leaveTypesMap[leave.ls_LeavTyp] || leave.ls_LeavTyp,
      fromDate: leave.ls_FromDate,
      toDate: leave.ls_ToDate,
      numDays: leave.ls_NofDays,
      reason: leave.ls_Reason,
      appliedDate: leave.createdAt
    }));

    return res.json({
      success: true,
      message: 'Pending leaves fetched successfully',
      pendingLeaves: formatted,
      count: formatted.length
    });
  } catch (error) {
    console.error('Error fetching pending leaves:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch pending leaves'
    });
  }
});

module.exports = router;
