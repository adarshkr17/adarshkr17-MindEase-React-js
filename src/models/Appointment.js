import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  therapistId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  anonymousName: { type: String, required: true, trim: true, maxlength: 40 },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  durationMinutes: { type: Number, required: true, min: 15, max: 180, default: 50 },
  status: { type: String, enum: ["pending", "confirmed", "rejected", "cancelled", "completed"], default: "pending", required: true },
  patientNote: { type: String, default: "", maxlength: 1000 },
  shareProfileWithTherapist: { type: Boolean, default: false },
  sharePhoneWithTherapist: { type: Boolean, default: false },
  slotKeys: { type: [Date], default: [] },
  active: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });

appointmentSchema.index({ patientId: 1, startsAt: -1 });
appointmentSchema.index({ therapistId: 1, startsAt: 1, status: 1 });
// A unique multikey index makes overlapping minute slots mutually exclusive,
// including when two booking requests arrive at the same time.
appointmentSchema.index({ therapistId: 1, slotKeys: 1 }, { unique: true, partialFilterExpression: { active: true } });

export default mongoose.models.Appointment || mongoose.model("Appointment", appointmentSchema);
