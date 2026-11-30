import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: "", maxlength: 2000 },
  body: { type: String, default: "", maxlength: 8000 },
  category: { type: String, default: "Wellness", maxlength: 80 },
  contentUrl: { type: String, default: "", maxlength: 2048 },
  published: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });

resourceSchema.index({ published: 1, title: 1 });

export default mongoose.models.Resource || mongoose.model("Resource", resourceSchema);
