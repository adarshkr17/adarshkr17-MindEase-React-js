import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  senderRole: { type: String, enum: ["patient", "therapist"], required: true },
  body: { type: String, required: true, trim: true, minlength: 1, maxlength: 4000 },
}, { timestamps: true, versionKey: false });

messageSchema.index({ appointmentId: 1, createdAt: 1 });

export default mongoose.models.Message || mongoose.model("Message", messageSchema);
