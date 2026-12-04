import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff', 'faculty'], default: 'staff' }
}, { timestamps: true });

const studentSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  rollNo: { type: String, required: true, unique: true, trim: true },
  department: { type: String, required: true },
  semester: { type: Number, min: 1, max: 12, required: true },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const facultySchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  department: { type: String, required: true },
  designation: { type: String, default: 'Assistant Professor' },
  phone: { type: String, default: '' }
}, { timestamps: true });

const courseSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  title: { type: String, required: true, trim: true },
  department: { type: String, required: true },
  semester: { type: Number, required: true, min: 1, max: 12 },
  credits: { type: Number, default: 3, min: 1, max: 10 }
}, { timestamps: true });

const attendanceSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Late'], required: true }
}, { timestamps: true });

attendanceSchema.index({ student: 1, course: 1, date: 1 }, { unique: true });

const feeSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  amount: { type: Number, required: true, min: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
  description: { type: String, default: 'Tuition fee' }
}, { timestamps: true });

export const User = model('User', userSchema);
export const Student = model('Student', studentSchema);
export const Faculty = model('Faculty', facultySchema);
export const Course = model('Course', courseSchema);
export const Attendance = model('Attendance', attendanceSchema);
export const Fee = model('Fee', feeSchema);
