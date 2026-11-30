import mongoose from "mongoose";

const journalEntrySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, default: "Journal entry", trim: true, maxlength: 160 },
  body: { type: String, required: true, trim: true, maxlength: 10000 },
  moodScore: { type: Number, min: 1, max: 10, default: null },
  entryDate: { type: Date, default: Date.now },
}, { timestamps: true, versionKey: false });

journalEntrySchema.index({ patientId: 1, entryDate: -1 });

export default mongoose.models.JournalEntry || mongoose.model("JournalEntry", journalEntrySchema);
