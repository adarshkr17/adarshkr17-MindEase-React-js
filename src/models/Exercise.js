import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: "", maxlength: 2000 },
  category: { type: String, default: "Mindfulness", maxlength: 80 },
  instructions: { type: [String], default: [] },
  published: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });

exerciseSchema.index({ published: 1, title: 1 });

export default mongoose.models.Exercise || mongoose.model("Exercise", exerciseSchema);
