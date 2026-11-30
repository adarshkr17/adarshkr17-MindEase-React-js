import mongoose from "mongoose";

const therapistProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  publicName: { type: String, required: true, trim: true, maxlength: 80 },
  specialization: { type: String, required: true, trim: true, maxlength: 120 },
  biography: { type: String, default: "", maxlength: 1200 },
  areasOfSupport: { type: String, default: "", trim: true, maxlength: 400 },
  therapeuticApproach: { type: String, default: "", trim: true, maxlength: 160 },
  languages: { type: String, default: "", trim: true, maxlength: 160 },
  firstSession: { type: String, default: "", trim: true, maxlength: 700 },
  yearsExperience: { type: Number, default: 0, min: 0, max: 80 },
  sessionDurationMinutes: { type: Number, default: 50, min: 15, max: 180 },
  acceptingBookings: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });

therapistProfileSchema.index({ publicName: 1 });

export default mongoose.models.TherapistProfile || mongoose.model("TherapistProfile", therapistProfileSchema);
