import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import { User, Student, Faculty, Course, Attendance, Fee } from '../models/index.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sanitizeBody = bodyObj => {
  const clean = { ...bodyObj };
  delete clean._id;
  delete clean.__v;
  delete clean.createdAt;
  delete clean.updatedAt;
  return clean;
};

const check = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  next();
};

router.post(
  '/auth/login',
  [body('email').isEmail().withMessage('Enter a valid email'), body('password').notEmpty().withMessage('Password is required')],
  check,
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  })
);

router.use(protect);
router.get('/auth/me', (req, res) => res.json({ user: req.user }));

router.get('/dashboard', asyncHandler(async (req, res) => {
  const [students, faculty, courses, fees, pendingFees, recentStudents, attendance] = await Promise.all([
    Student.countDocuments(),
    Faculty.countDocuments(),
    Course.countDocuments(),
    Fee.aggregate([{ $match: { status: 'Paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Fee.countDocuments({ status: { $in: ['Pending', 'Overdue'] } }),
    Student.find().sort({ createdAt: -1 }).limit(5).select('name email rollNo department semester status'),
    Attendance.countDocuments({ status: 'Present' })
  ]);
  res.json({ students, faculty, courses, revenue: fees[0]?.total || 0, pendingFees, attendance, recentStudents });
}));

const populateFields = (query, populate) => {
  for (const field of populate) {
    query = query.populate(field, field === 'student' ? 'name rollNo' : 'title code');
  }
  return query;
};

async function buildFilter(path, search) {
  if (!search || !String(search).trim()) return {};
  const regex = { $regex: escapeRegex(String(search).trim()), $options: 'i' };

  if (path === 'students') {
    return { $or: ['name', 'rollNo', 'email', 'department', 'status'].map(field => ({ [field]: regex })) };
  }
  if (path === 'faculty') {
    return { $or: ['name', 'email', 'department', 'designation'].map(field => ({ [field]: regex })) };
  }
  if (path === 'courses') {
    return { $or: ['title', 'code', 'department'].map(field => ({ [field]: regex })) };
  }
  if (path === 'attendance') {
    const [matchingStudents, matchingCourses] = await Promise.all([
      Student.find({ $or: [{ name: regex }, { rollNo: regex }] }).select('_id'),
      Course.find({ $or: [{ title: regex }, { code: regex }] }).select('_id')
    ]);
    return {
      $or: [
        { status: regex },
        { student: { $in: matchingStudents.map(s => s._id) } },
        { course: { $in: matchingCourses.map(c => c._id) } }
      ]
    };
  }
  if (path === 'fees') {
    const matchingStudents = await Student.find({ $or: [{ name: regex }, { rollNo: regex }] }).select('_id');
    return {
      $or: [
        { status: regex },
        { description: regex },
        { student: { $in: matchingStudents.map(s => s._id) } }
      ]
    };
  }
  return {};
}

async function verifyRelations(path, payload, isUpdate = false) {
  if (path !== 'attendance' && path !== 'fees') return null;

  if (!isUpdate || payload.student !== undefined) {
    if (!mongoose.isValidObjectId(payload.student)) return 'Valid student selection is required';
    const studentExists = await Student.exists({ _id: payload.student });
    if (!studentExists) return 'Selected student was not found';
  }
  if (path === 'attendance' && (!isUpdate || payload.course !== undefined)) {
    if (!mongoose.isValidObjectId(payload.course)) return 'Valid course selection is required';
    const courseExists = await Course.exists({ _id: payload.course });
    if (!courseExists) return 'Selected course was not found';
  }
  return null;
}

const resources = [
  { path: 'students', Model: Student },
  { path: 'faculty', Model: Faculty },
  { path: 'courses', Model: Course },
  { path: 'attendance', Model: Attendance, populate: ['student', 'course'] },
  { path: 'fees', Model: Fee, populate: ['student'] }
];

for (const resource of resources) {
  const { path, Model, populate = [] } = resource;

  router.get(`/${path}`, asyncHandler(async (req, res) => {
    const filter = await buildFilter(path, req.query.search);
    const q = populateFields(Model.find(filter).sort({ createdAt: -1 }), populate);
    res.json(await q);
  }));

  router.post(`/${path}`, asyncHandler(async (req, res) => {
    const payload = sanitizeBody(req.body);
    const relationError = await verifyRelations(path, payload, false);
    if (relationError) return res.status(400).json({ message: relationError });

    const created = await Model.create(payload);
    const item = populate.length ? await populateFields(Model.findById(created._id), populate) : created;
    res.status(201).json(item);
  }));

  router.get(`/${path}/:id`, asyncHandler(async (req, res) => {
    const item = await populateFields(Model.findById(req.params.id), populate);
    if (!item) return res.status(404).json({ message: 'Record not found' });
    res.json(item);
  }));

  router.put(`/${path}/:id`, asyncHandler(async (req, res) => {
    const payload = sanitizeBody(req.body);
    const relationError = await verifyRelations(path, payload, true);
    if (relationError) return res.status(400).json({ message: relationError });

    let q = Model.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    q = populateFields(q, populate);
    const item = await q;
    if (!item) return res.status(404).json({ message: 'Record not found' });
    res.json(item);
  }));

  router.delete(`/${path}/:id`, allowRoles('admin'), asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Record not found' });
    if (path === 'students') {
      await Promise.all([
        Attendance.deleteMany({ student: item._id }),
        Fee.deleteMany({ student: item._id })
      ]);
    } else if (path === 'courses') {
      await Attendance.deleteMany({ course: item._id });
    }
    res.json({ message: 'Record deleted successfully' });
  }));
}

export default router;
