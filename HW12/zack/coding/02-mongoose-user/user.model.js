// Problem 2: Mongoose User model with validation.
import mongoose from 'mongoose';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      minlength: [2, 'name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true, // note: this creates a unique index, it is NOT a validator
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => EMAIL_RE.test(v),
        message: (props) => `"${props.value}" is not a valid email address`,
      },
    },
    age: {
      type: Number,
      min: [0, 'age cannot be negative'],
      max: [150, 'age cannot exceed 150'],
      default: 18,
    },
    role: {
      type: String,
      enum: { values: ['student', 'mentor', 'admin'], message: 'invalid role: {VALUE}' },
      default: 'student',
    },
    tags: [String],
    profile: {
      bio: { type: String },
    },
  },
  {
    timestamps: true,
    // Extra credit: make virtuals show up in JSON / plain-object output.
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Extra credit: virtual field. Regular function (not arrow) so `this` is the doc.
userSchema.virtual('displayName').get(function () {
  return `${this.name} (${this.role})`;
});

export const User = mongoose.model('User', userSchema);
