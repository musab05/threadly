import mongoose from 'mongoose';
const { Schema } = mongoose;

const salaryInsightSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    // The identity is stored for one-submission-per-role enforcement,
    // but never exposed in API responses
    jobTitle: { type: String, required: true, trim: true },
    industry: { type: String, trim: true },
    experienceYears: { type: Number, required: true, min: 0, max: 50 },
    salary: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD', enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'] },
    location: { type: String, trim: true },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'],
      default: 'Full-time',
    },
    satisfactionRating: { type: Number, min: 1, max: 5 },
    includesBenefits: { type: Boolean, default: false },
    isRemote: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Compound index: one submission per user per jobTitle
salaryInsightSchema.index({ user: 1, jobTitle: 1 }, { unique: true });
// Query indices
salaryInsightSchema.index({ jobTitle: 1 });
salaryInsightSchema.index({ industry: 1 });

export default mongoose.model('SalaryInsight', salaryInsightSchema);
