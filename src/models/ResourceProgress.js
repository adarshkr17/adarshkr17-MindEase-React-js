import mongoose from "mongoose";

const resourceProgressSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", required: true },
  viewedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

resourceProgressSchema.index({ patientId: 1, resourceId: 1 }, { unique: true });

export default mongoose.models.ResourceProgress || mongoose.model("ResourceProgress", resourceProgressSchema);
