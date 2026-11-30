import mongoose from "mongoose";

const sessionRecordSchema = new mongoose.Schema({
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true, unique: true },
  therapistId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  summary: { type: String, default: "", maxlength: 5000 },
  durationMinutes: { type: Number, min: 0, max: 300, default: null },
  patientAuthorized: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });

sessionRecordSchema.index({ therapistId: 1, createdAt: -1 });

export default mongoose.models.SessionRecord || mongoose.model("SessionRecord", sessionRecordSchema);
