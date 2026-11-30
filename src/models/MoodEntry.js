import mongoose from "mongoose";

const moodEntrySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  moodScore: { type: Number, required: true, min: 1, max: 10 },
  moodLabel: { type: String, required: true, maxlength: 40 },
  notes: { type: String, default: "", maxlength: 2000 },
  recordedAt: { type: Date, default: Date.now },
}, { timestamps: true, versionKey: false });

moodEntrySchema.index({ patientId: 1, recordedAt: -1 });

export default mongoose.models.MoodEntry || mongoose.model("MoodEntry", moodEntrySchema);
