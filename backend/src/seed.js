import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { User, Student, Faculty, Course, Attendance, Fee } from './models/index.js';

await connectDB();
await Promise.all([User.deleteMany(), Student.deleteMany(), Faculty.deleteMany(), Course.deleteMany(), Attendance.deleteMany(), Fee.deleteMany()]);
const password = await bcrypt.hash('Admin@123', 12);
await User.create({ name: 'College Administrator', email: 'admin@college.edu', password, role: 'admin' });
const students = await Student.insertMany([
  { name: 'Aarav Sharma', email: 'aarav@example.com', phone: '9876543210', rollNo: 'CSE24001', department: 'Computer Science', semester: 5 },
  { name: 'Ananya Singh', email: 'ananya@example.com', phone: '9876543211', rollNo: 'CSE24002', department: 'Computer Science', semester: 5 },
  { name: 'Rohan Verma', email: 'rohan@example.com', phone: '9876543212', rollNo: 'ECE24001', department: 'Electronics', semester: 3 },
  { name: 'Priya Patel', email: 'priya@example.com', phone: '9876543213', rollNo: 'ME24001', department: 'Mechanical', semester: 7 }
]);
await Faculty.insertMany([
  { name: 'Dr. Neha Mishra', email: 'neha@college.edu', department: 'Computer Science', designation: 'Associate Professor' },
  { name: 'Prof. Amit Kumar', email: 'amit@college.edu', department: 'Electronics', designation: 'Assistant Professor' }
]);
const courses = await Course.insertMany([
  { code: 'CS501', title: 'Database Management Systems', department: 'Computer Science', semester: 5, credits: 4 },
  { code: 'CS502', title: 'Web Technology', department: 'Computer Science', semester: 5, credits: 3 },
  { code: 'EC301', title: 'Digital Electronics', department: 'Electronics', semester: 3, credits: 4 }
]);
const today = new Date(new Date().toISOString().slice(0, 10));
await Attendance.create([
  { student: students[0]._id, course: courses[0]._id, date: today, status: 'Present' },
  { student: students[1]._id, course: courses[0]._id, date: today, status: 'Absent' }
]);
await Fee.create([
  { student: students[0]._id, amount: 35000, dueDate: today, status: 'Paid', description: 'Semester fee' },
  { student: students[1]._id, amount: 35000, dueDate: today, status: 'Pending', description: 'Semester fee' }
]);
console.log('Seed complete. Login: admin@college.edu / Admin@123');
process.exit(0);
