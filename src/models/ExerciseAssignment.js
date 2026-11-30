import mongoose from "mongoose";

const exerciseAssignmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: "Exercise", required: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  completionPercent: { type: Number, default: 0, min: 0, max: 100 },
  minutesSpent: { type: Number, default: 0, min: 0 },
}, { timestamps: true, versionKey: false });

exerciseAssignmentSchema.index({ patientId: 1, exerciseId: 1 }, { unique: true });
exerciseAssignmentSchema.index({ patientId: 1, createdAt: -1 });

export default mongoose.models.ExerciseAssignment || mongoose.model("ExerciseAssignment", exerciseAssignmentSchema);
