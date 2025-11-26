const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Allowance = require('./models/Allowance');
const AllowanceType = require('./models/AllowanceType');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../uploads/allowance');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, and documents are allowed!'));
    }
  }
});

// GET ALLOWANCE TYPES
router.get('/allowance-types', async (req, res) => {
  try {
    const allowanceTypes = await AllowanceType.find({ isActive: true });

    const formattedTypes = allowanceTypes.map(type => ({
      code: type.ls_CODE,
      name: type.ls_NAME,
      filePath: type.ls_FinalFilePath
    }));

    return res.json({ 
      success: true, 
      message: "Allowance types fetched successfully", 
      allowanceTypes: formattedTypes 
    });
  } catch (err) {
    console.error('Error fetching allowance types:', err);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to fetch allowance types",
      error: err.message 
    });
  }
});

// APPLY ALLOWANCE
router.post('/allowance-apply', upload.any(), async (req, res) => {
  try {
    let { ls_MONTH, lst_ClsAllowenceApplyDtl } = req.body;

    if (typeof lst_ClsAllowenceApplyDtl === 'string') {
      lst_ClsAllowenceApplyDtl = JSON.parse(lst_ClsAllowenceApplyDtl);
    }

    if (!ls_MONTH) {
      return res.status(400).json({ 
        success: false, 
        message: "Month is required" 
      });
    }

    if (!lst_ClsAllowenceApplyDtl || !Array.isArray(lst_ClsAllowenceApplyDtl) || lst_ClsAllowenceApplyDtl.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "At least one allowance entry is required" 
      });
    }

    // Get employee code from first entry
    const ls_EMPCODE = lst_ClsAllowenceApplyDtl[0].ls_EMPCODE;

    // Process entries
    const processedEntries = lst_ClsAllowenceApplyDtl.map((entry, index) => {
      let fileDetails = null;

      if (entry.lst_ClsAllowenceFileDtl && entry.lst_ClsAllowenceFileDtl.length > 0) {
        fileDetails = entry.lst_ClsAllowenceFileDtl.map(fileRef => {
          const uploadedFile = req.files ? req.files.find(f => f.fieldname === fileRef.ls_FILEPATH) : null;

          if (uploadedFile) {
            return {
              ls_FILEPATH: uploadedFile.path || uploadedFile.filename,
              ls_REMARKS: fileRef.ls_REMARKS || entry.ls_REMARKS || 'File attachment'
            };
          } else {
            return {
              ls_FILEPATH: fileRef.ls_FILEPATH,
              ls_REMARKS: fileRef.ls_REMARKS || entry.ls_REMARKS || 'File attachment'
            };
          }
        });
      }

      return {
        li_LineId: parseInt(entry.li_LineId) || (index + 1),
        ls_EMPCODE: entry.ls_EMPCODE?.toString() || '',
        ls_EXTYPE: entry.ls_EXTYPE || '',
        ls_APLYDATE: entry.ls_APLYDATE || '',
        ld_AMT: parseFloat(entry.ld_AMT) || 0,
        ls_REMARKS: entry.ls_REMARKS || '',
        lst_ClsAllowenceFileDtl: fileDetails || []
      };
    });

    // Create new allowance record
    const newAllowance = new Allowance({
      ls_MONTH,
      ls_EMPCODE,
      lst_ClsAllowenceApplyDtl: processedEntries,
      ls_Status: 'Pending'
    });

    await newAllowance.save();

    return res.json({ 
      success: true, 
      message: "Allowance applied successfully", 
      data: {
        ls_DocEntry: newAllowance.ls_DocEntry,
        allowance: newAllowance
      }
    });
  } catch (err) {
    console.error('Allowance Application Error:', err);
    return res.status(500).json({
      success: false,
      message: "Allowance application failed",
      error: err.message
    });
  }
});

// GET ALLOWANCE HISTORY
router.get('/allowance-history/:empCode', async (req, res) => {
  try {
    const { empCode } = req.params;
    const allowances = await Allowance.find({ ls_EMPCODE: empCode }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: "Allowance history fetched successfully",
      allowances
    });
  } catch (err) {
    console.error('Error fetching allowance history:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch allowance history",
      error: err.message
    });
  }
});

// DELETE ALLOWANCE
router.post('/allowance-delete', async (req, res) => {
  try {
    const { ls_DocEntry } = req.body;

    if (!ls_DocEntry) {
      return res.status(400).json({ 
        success: false, 
        message: "Document entry is required" 
      });
    }

    const deletedAllowance = await Allowance.findOneAndDelete({ ls_DocEntry });

    if (!deletedAllowance) {
      return res.status(404).json({
        success: false,
        message: "Allowance not found"
      });
    }

    return res.json({ 
      success: true, 
      message: "Allowance deleted successfully"
    });
  } catch (err) {
    console.error('Error deleting allowance:', err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete allowance",
      error: err.message
    });
  }
});

module.exports = router;