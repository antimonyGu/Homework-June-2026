import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'title is required'],
      trim: true,
      minlength: [1, 'title cannot be empty'],
    },
    description: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: { values: ['todo', 'in_progress', 'done'], message: 'invalid status: {VALUE}' },
      default: 'todo',
    },
    priority: {
      type: String,
      enum: { values: ['low', 'medium', 'high'], message: 'invalid priority: {VALUE}' },
      default: 'medium',
    },
    dueDate: { type: Date },
    // Extra credit: soft delete. Deleted tasks keep their data but are hidden
    // from normal queries.
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true } // createdAt / updatedAt
);

export const Task = mongoose.model('Task', taskSchema);
