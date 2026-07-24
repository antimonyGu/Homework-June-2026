// Problem 4: mini project system models (User, Project, Task) with references,
// hooks, and virtuals. Shared by the mini-project API (04) and reports API (05).
import mongoose from 'mongoose';

// ---------- User ----------
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: {
      type: String,
      enum: ['student', 'mentor', 'admin'],
      default: 'student',
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Extra credit: virtual field.
userSchema.virtual('fullName').get(function () {
  return `${this.name} <${this.email}>`;
});

// ---------- Project ----------
const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'MiniUser', required: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Auto-generate slug before save. Must be a regular function: an arrow
// function would not get the document bound to `this`.
projectSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug =
      this.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') +
      '-' +
      this._id.toString().slice(-6); // suffix keeps slugs unique
  }
  next();
});

// Virtual populate: a project's tasks live in the tasks collection.
projectSchema.virtual('tasks', {
  ref: 'MiniTask',
  localField: '_id',
  foreignField: 'project',
});

// Extra credit: taskCount virtual (uses the virtual populate with count mode).
projectSchema.virtual('taskCount', {
  ref: 'MiniTask',
  localField: '_id',
  foreignField: 'project',
  count: true,
});

// ---------- Task ----------
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'MiniUser' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'MiniProject', required: true },
    dueDate: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Model names are prefixed to avoid clashing with problems 2/3 if run against
// the same database.
export const User = mongoose.model('MiniUser', userSchema);
export const Project = mongoose.model('MiniProject', projectSchema);
export const Task = mongoose.model('MiniTask', taskSchema);
