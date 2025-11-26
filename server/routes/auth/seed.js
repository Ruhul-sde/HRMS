
const bcrypt = require('bcryptjs');
const Employee = require('./models/Employee');
const LeaveType = require('./models/LeaveType');
const AllowanceType = require('./models/AllowanceType');

const seedDatabase = async () => {
  try {
    // Clear existing data
    await Employee.deleteMany({});
    await LeaveType.deleteMany({});
    await AllowanceType.deleteMany({});
    
    console.log('🗑️  Existing data cleared');

    // Seed Leave Types
    const leaveTypes = [
      { 
        ls_CODE: 'CL', 
        ls_NAME: 'Casual Leave', 
        li_ALLOWEDLEAVE: 12, 
        isActive: true 
      },
      { 
        ls_CODE: 'SL', 
        ls_NAME: 'Sick Leave', 
        li_ALLOWEDLEAVE: 10, 
        isActive: true 
      },
      { 
        ls_CODE: 'PL', 
        ls_NAME: 'Privilege Leave', 
        li_ALLOWEDLEAVE: 15, 
        isActive: true 
      },
      { 
        ls_CODE: 'ML', 
        ls_NAME: 'Maternity Leave', 
        li_ALLOWEDLEAVE: 180, 
        isActive: true 
      },
      { 
        ls_CODE: 'PTL', 
        ls_NAME: 'Paternity Leave', 
        li_ALLOWEDLEAVE: 15, 
        isActive: true 
      },
      { 
        ls_CODE: 'LWP', 
        ls_NAME: 'Leave Without Pay', 
        li_ALLOWEDLEAVE: 0, 
        isActive: true 
      }
    ];

    await LeaveType.insertMany(leaveTypes);
    console.log('✅ Leave types seeded successfully');

    // Seed Allowance Types
    const allowanceTypes = [
      { ls_CODE: 'MEAL', ls_NAME: 'Meal Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'TRAVEL', ls_NAME: 'Travel Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'MEDICAL', ls_NAME: 'Medical Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'DA', ls_NAME: 'Dearness Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'HRA', ls_NAME: 'House Rent Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'CONV', ls_NAME: 'Conveyance Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'PHONE', ls_NAME: 'Phone Allowance', ls_FinalFilePath: '', isActive: true },
      { ls_CODE: 'UNIFORM', ls_NAME: 'Uniform Allowance', ls_FinalFilePath: '', isActive: true }
    ];

    await AllowanceType.insertMany(allowanceTypes);
    console.log('✅ Allowance types seeded successfully');

    // Seed Sample Employees
    const hashedPassword = await bcrypt.hash('password123', 10);

    const employees = [
      {
        ls_EMPCODE: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: hashedPassword,
        department: 'IT',
        designation: 'Software Engineer'
      },
      {
        ls_EMPCODE: 'EMP002',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        password: hashedPassword,
        department: 'HR',
        designation: 'HR Manager'
      },
      {
        ls_EMPCODE: 'EMP003',
        name: 'Mike Johnson',
        email: 'mike.johnson@example.com',
        password: hashedPassword,
        department: 'Sales',
        designation: 'Sales Executive'
      }
    ];

    await Employee.insertMany(employees);
    console.log('✅ Employees seeded successfully');

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

module.exports = seedDatabase;
