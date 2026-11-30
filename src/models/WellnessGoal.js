import mongoose from "mongoose";

const wellnessGoalSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  description: { type: String, default: "", maxlength: 1000 },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  dueOn: { type: Date, default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

wellnessGoalSchema.index({ patientId: 1, createdAt: -1 });

export default mongoose.models.WellnessGoal || mongoose.model("WellnessGoal", wellnessGoalSchema);
