import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  username: { type: String, trim: true, lowercase: true, minlength: 3, maxlength: 24, match: /^[a-z0-9_]+$/ },
  phoneNumber: { type: String, trim: true, match: /^\+[1-9]\d{7,14}$/ },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["patient", "therapist"], default: "patient", required: true },
  timezone: { type: String, default: "UTC", maxlength: 80 },
  disabledAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true, sparse: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
