import express from "express";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import connectToDatabase from "../src/lib/mongodb.js";
import { signUpSchema, moodEntrySchema, goalSchema, bookingSchema, messageSchema, usernameSchema, phoneNumberSchema, objectIdSchema } from "../src/lib/validation.js";
import { authenticate, clearSessionCookie, getSessionUser, requireUser, setSessionCookie, toPublicUser } from "./auth.js";
import User from "../src/models/User.js";
import TherapistProfile from "../src/models/TherapistProfile.js";
import MoodEntry from "../src/models/MoodEntry.js";
import WellnessGoal from "../src/models/WellnessGoal.js";
import JournalEntry from "../src/models/JournalEntry.js";
import Appointment from "../src/models/Appointment.js";
import Message from "../src/models/Message.js";
import Resource from "../src/models/Resource.js";
import ResourceProgress from "../src/models/ResourceProgress.js";
import Exercise from "../src/models/Exercise.js";
import ExerciseAssignment from "../src/models/ExerciseAssignment.js";
import SessionRecord from "../src/models/SessionRecord.js";

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
const moodLabels = ["Very low", "Low", "Low", "A little low", "Below average", "Okay", "Fair", "Good", "Very good", "Great"];
const id = (value) => value?._id?.toString?.() || value?.toString?.() || "";
const clean = (value) => JSON.parse(JSON.stringify(value));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/auth/me", async (req, res, next) => {
  try { const user = await getSessionUser(req); res.json({ user }); } catch (error) { next(error); }
});
app.post("/api/auth/login", async (req, res, next) => {
  try {
    const user = await authenticate(req.body.email, req.body.password);
    if (!user) return res.status(400).json({ error: "We couldn't sign you in with those details." });
    setSessionCookie(res, user);
    return res.json({ user: toPublicUser({ ...user.toObject(), id: user._id.toString(), timezone: user.timezone || "UTC", username: user.username || "", phoneNumber: user.phoneNumber || "" }) });
  } catch (error) { return next(error); }
});
app.post("/api/auth/register", async (req, res, next) => {
  try {
    const parsed = signUpSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || "Check the registration details and try again." });
    await connectToDatabase();
    const { name, username, phoneNumber, email, password, role, specialization, biography } = parsed.data;
    await User.init();
    const session = await User.startSession();
    let user;
    try {
      await session.withTransaction(async () => {
        [user] = await User.create([{ name, username, phoneNumber, email, passwordHash: await bcrypt.hash(password, 12), role }], { session });
        if (role === "therapist") await TherapistProfile.create([{ userId: user._id, publicName: name, specialization, biography }], { session });
      });
    } finally { await session.endSession(); }
    return res.json({ success: true });
  } catch (error) {
    if (error?.code === 11000) return res.status(400).json({ error: error.keyPattern?.username || error.keyValue?.username ? "That username is already taken. Choose another one." : "An account with this email already exists. Try signing in." });
    return next(error);
  }
});
app.post("/api/auth/logout", (_req, res) => { clearSessionCookie(res); res.json({ success: true }); });
app.post("/api/auth/password-reset", (_req, res) => res.status(400).json({ error: "Email password reset is not enabled. Sign in and change your password from settings, or contact support." }));

app.get("/api/data/:page", async (req, res, next) => {
  try {
    const { page } = req.params;
    const user = await getSessionUser(req);
    if (["dashboard", "mood", "journal", "goals", "progress", "sessions", "resources", "exercises", "settings", "appointments", "messages", "therapist", "therapist-profile", "consultation"].includes(page) && !user) return res.status(401).json({ error: "Please sign in to continue." });
    if (page === "home" || page === "help") return res.json({ user });
    if (page !== "therapists") {
      const patientPages = ["dashboard", "mood", "journal", "goals", "progress", "sessions", "resources", "exercises", "appointments"];
      const therapistPages = ["therapist", "therapist-profile"];
      if (patientPages.includes(page) && user?.role !== "patient") return res.status(403).json({ error: "This page is for patient accounts." });
      if (therapistPages.includes(page) && user?.role !== "therapist") return res.status(403).json({ error: "This page is for therapist accounts." });
    }
    await connectToDatabase();
    if (page === "settings") return res.json({ user, profile: { display_name: user.name, username: user.username, phone_number: user.phoneNumber, role: user.role, timezone: user.timezone } });
    if (page === "mood") return res.json({ entries: clean(await MoodEntry.find({ patientId: user.id }).sort({ recordedAt: -1 }).limit(30).lean()) });
    if (page === "journal") return res.json({ entries: clean(await JournalEntry.find({ patientId: user.id }).sort({ entryDate: -1 }).limit(50).lean()) });
    if (page === "goals") return res.json({ goals: clean(await WellnessGoal.find({ patientId: user.id }).sort({ createdAt: -1 }).lean()) });
    if (page === "progress") {
      const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0, 0, 0, 0);
      const [moods, goals, sessions, exerciseCount] = await Promise.all([MoodEntry.find({ patientId: user.id, recordedAt: { $gte: since } }).sort({ recordedAt: 1 }).lean(), WellnessGoal.find({ patientId: user.id }).sort({ createdAt: -1 }).limit(8).lean(), Appointment.countDocuments({ patientId: user.id, status: "completed" }), ExerciseAssignment.countDocuments({ patientId: user.id })]);
      const average = moods.length ? Math.round(moods.reduce((sum, mood) => sum + mood.moodScore, 0) / moods.length * 10) : 0;
      const days = Array.from({ length: 7 }, (_, index) => { const day = new Date(since); day.setDate(since.getDate() + index); const entries = moods.filter((mood) => new Date(mood.recordedAt).toDateString() === day.toDateString()); return { label: day.toLocaleDateString("en", { weekday: "short" }), score: entries.length ? Math.round(entries.reduce((sum, mood) => sum + mood.moodScore, 0) / entries.length * 10) : 0, count: entries.length }; });
      return res.json({ moods: clean(moods), goals: clean(goals), sessions, exerciseCount, average, completedGoals: goals.filter((goal) => goal.progress === 100).length, days });
    }
    if (page === "sessions") {
      const appointments = await Appointment.find({ patientId: user.id }).select("_id").lean();
      return res.json({ records: clean(await SessionRecord.find({ appointmentId: { $in: appointments.map((item) => item._id) }, patientAuthorized: true }).populate("therapistId", "name").sort({ createdAt: -1 }).lean()) });
    }
    if (page === "resources") {
      const [resources, progress] = await Promise.all([Resource.find({ published: true }).sort({ category: 1, title: 1 }).lean(), ResourceProgress.find({ patientId: user.id, completedAt: { $ne: null } }).select("resourceId").lean()]);
      return res.json({ resources: clean(resources), completed: progress.map((item) => id(item.resourceId)) });
    }
    if (page === "exercises") {
      const [assignments, catalog] = await Promise.all([ExerciseAssignment.find({ patientId: user.id }).populate("exerciseId", "title description category instructions").sort({ createdAt: -1 }).lean(), Exercise.find({ published: true }).sort({ title: 1 }).lean()]);
      return res.json({ assignments: clean(assignments), catalog: clean(catalog) });
    }
    if (page === "appointments") {
      const [therapistDocs, appointmentDocs] = await Promise.all([TherapistProfile.find({ acceptingBookings: { $ne: false } }).sort({ publicName: 1 }).lean(), Appointment.find({ patientId: user.id }).sort({ startsAt: -1 }).limit(30).lean()]);
      const therapistIdsForAvailability = therapistDocs.map((therapist) => therapist.userId);
      const busyDocs = therapistIdsForAvailability.length ? await Appointment.find({ therapistId: { $in: therapistIdsForAvailability }, status: { $in: ["pending", "confirmed"] }, active: { $ne: false }, endsAt: { $gt: new Date() } }).select("therapistId startsAt endsAt").lean() : [];
      const therapistIds = [...new Set(appointmentDocs.map((a) => id(a.therapistId)))];
      const history = therapistIds.length ? await TherapistProfile.find({ userId: { $in: therapistIds } }).select("userId publicName specialization").lean() : [];
      const byId = new Map([...therapistDocs, ...history].map((t) => [id(t.userId), t]));
      return res.json({ therapists: clean(therapistDocs.map((t) => ({ user_id: id(t.userId), public_name: t.publicName, specialization: t.specialization, session_duration_minutes: t.sessionDurationMinutes }))), busySlots: busyDocs.map((a) => ({ therapist_id: id(a.therapistId), starts_at: a.startsAt, ends_at: a.endsAt })), appointments: clean(appointmentDocs.map((a) => ({ ...a, id: id(a._id), starts_at: a.startsAt, duration_minutes: a.durationMinutes, therapist: byId.has(id(a.therapistId)) ? { public_name: byId.get(id(a.therapistId)).publicName, specialization: byId.get(id(a.therapistId)).specialization } : null }))) });
    }
    if (page === "therapists") {
      const query = String(req.query.q || "").trim().slice(0, 80);
      const filter = { acceptingBookings: { $ne: false } };
      const searchTerm = query.replace(/^@/, "");
      if (searchTerm) {
        const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escaped, "i");
        const users = await User.find({ role: "therapist", username: searchRegex }).select("_id username").lean();
        filter.$or = [{ publicName: searchRegex }, { specialization: searchRegex }, { biography: searchRegex }, { areasOfSupport: searchRegex }, { therapeuticApproach: searchRegex }, { languages: searchRegex }, ...(users.length ? [{ userId: { $in: users.map((u) => u._id) } }] : [])];
      }
      const therapists = await TherapistProfile.find(filter).sort({ publicName: 1 }).limit(100).lean();
      const users = therapists.length ? await User.find({ _id: { $in: therapists.map((t) => t.userId) }, role: "therapist" }).select("_id username").lean() : [];
      const usernames = Object.fromEntries(users.map((u) => [id(u._id), u.username]));
      return res.json({ user, query, therapists: clean(therapists.map((t) => ({ ...t, username: usernames[id(t.userId)] || "" }))) });
    }
    if (page === "dashboard") {
      const now = new Date();
      const [moods, goals, appointments, completedSessions, exercises, resources, pastAppointments] = await Promise.all([MoodEntry.find({ patientId: user.id }).sort({ recordedAt: -1 }).limit(365).lean(), WellnessGoal.find({ patientId: user.id }).sort({ createdAt: -1 }).limit(12).lean(), Appointment.find({ patientId: user.id, status: { $in: ["pending", "confirmed"] }, startsAt: { $gte: now } }).sort({ startsAt: 1 }).limit(6).populate("therapistId", "name").lean(), Appointment.countDocuments({ patientId: user.id, status: "completed" }), ExerciseAssignment.find({ patientId: user.id }).sort({ createdAt: -1 }).limit(8).populate("exerciseId", "title category").lean(), ResourceProgress.find({ patientId: user.id, completedAt: { $ne: null } }).sort({ completedAt: -1 }).limit(4).populate("resourceId", "title").lean(), Appointment.find({ patientId: user.id }).select("_id").sort({ startsAt: -1 }).limit(100).lean()]);
      const records = pastAppointments.length ? await SessionRecord.find({ appointmentId: { $in: pastAppointments.map((a) => a._id) }, patientAuthorized: true }).sort({ createdAt: -1 }).limit(5).populate("therapistId", "name").lean() : [];
      const total = moods.reduce((sum, m) => sum + m.moodScore, 0);
      return res.json({ user, data: { displayName: user.name, moods: clean(moods.map((m) => ({ id: id(m._id), mood_score: m.moodScore, mood_label: m.moodLabel, recorded_at: m.recordedAt }))), goals: clean(goals.map((g) => ({ id: id(g._id), title: g.title, progress: g.progress, completed_at: g.completedAt, due_on: g.dueOn }))), appointments: clean(appointments.map((a) => ({ id: id(a._id), starts_at: a.startsAt, duration_minutes: a.durationMinutes, status: a.status, anonymous_name: a.anonymousName, therapist: { public_name: a.therapistId?.name || "Your therapist" } }))), completedSessions, exercises: clean(exercises.map((e) => ({ id: id(e._id), exercise: { title: e.exerciseId?.title || "Wellness practice", category: e.exerciseId?.category || "Wellness" }, progress: { completion_percent: e.completionPercent, minutes_spent: e.minutesSpent, note_count: 0, attachment_count: 0 } }))), completedResources: clean(resources.map((r) => ({ completed_at: r.completedAt, resource: { title: r.resourceId?.title || "Completed resource" } }))), records: clean(records.map((r) => ({ id: id(r._id), title: r.title, duration_minutes: r.durationMinutes, appointment: { therapist: { public_name: r.therapistId?.name || "Your therapist" } } }))), connected: true, averageMood: moods.length ? Math.round(total / moods.length * 10) : 0 } });
    }
    if (page === "messages") {
      const appointments = await Appointment.find({ status: { $in: ["pending", "confirmed"] }, ...(user.role === "patient" ? { patientId: user.id } : { therapistId: user.id }) }).sort({ startsAt: -1 }).limit(50).lean();
      const ids = appointments.map((a) => a._id);
      const messageIds = user.role === "therapist" ? appointments.filter((a) => a.status === "confirmed").map((a) => a._id) : ids;
      const [messages, therapists, patients] = await Promise.all([messageIds.length ? Message.find({ appointmentId: { $in: messageIds } }).sort({ createdAt: 1 }).lean() : [], user.role === "patient" && appointments.length ? TherapistProfile.find({ userId: { $in: appointments.map((a) => a.therapistId) } }).select("userId publicName specialization").lean() : [], user.role === "therapist" ? User.find({ _id: { $in: appointments.filter((a) => a.shareProfileWithTherapist).map((a) => a.patientId) } }).select("_id name username").lean() : []]);
      const patientById = Object.fromEntries(patients.map((patient) => [id(patient._id), { name: patient.name, username: patient.username }]));
      return res.json({ user, appointments: clean(appointments), messages: clean(messages), therapists: clean(therapists), patientById });
    }
    if (page === "consultation") {
      const appointment = await Appointment.findOne({ _id: req.query.id, ...(user.role === "patient" ? { patientId: user.id } : { therapistId: user.id }) }).lean();
      if (!appointment) return res.status(404).json({ error: "Consultation not found." });
      const [messages, therapist, patient] = await Promise.all([Message.find({ appointmentId: appointment._id }).sort({ createdAt: 1 }).lean(), user.role === "patient" ? TherapistProfile.findOne({ userId: appointment.therapistId }).select("publicName specialization").lean() : null, user.role === "therapist" && (appointment.shareProfileWithTherapist || appointment.sharePhoneWithTherapist) ? User.findById(appointment.patientId).select("name username phoneNumber").lean() : null]);
      const sharedPatient = patient ? { name: appointment.shareProfileWithTherapist ? patient.name : "", username: appointment.shareProfileWithTherapist ? patient.username : "", phoneNumber: appointment.status === "confirmed" && appointment.sharePhoneWithTherapist ? patient.phoneNumber : "" } : null;
      return res.json({ user, appointment: clean(appointment), messages: clean(messages), therapist: clean(therapist), patient: sharedPatient });
    }
    if (page === "therapist") {
      const appointments = await Appointment.find({ therapistId: user.id }).sort({ startsAt: -1 }).limit(250).lean();
      const profile = await TherapistProfile.findOne({ userId: user.id }).lean();
      const appointmentIds = appointments.map((a) => a._id);
      const records = appointmentIds.length ? await SessionRecord.find({ appointmentId: { $in: appointmentIds } }).lean() : [];
      const shareIds = appointments.filter((a) => a.status === "confirmed" && a.sharePhoneWithTherapist).map((a) => a.patientId);
      const patientIds = appointments.filter((a) => a.shareProfileWithTherapist).map((a) => a.patientId);
      const [phoneUsers, sharedPatients] = await Promise.all([shareIds.length ? User.find({ _id: { $in: shareIds } }).select("_id phoneNumber").lean() : [], patientIds.length ? User.find({ _id: { $in: patientIds } }).select("_id name username").lean() : []]);
      const phoneByPatientId = Object.fromEntries(phoneUsers.map((p) => [id(p._id), /^\+[1-9]\d{7,14}$/.test(p.phoneNumber || "") ? p.phoneNumber : ""]));
      const patientById = Object.fromEntries(sharedPatients.map((p) => [id(p._id), { name: p.name, username: p.username }]));
      return res.json({ user, profile: clean(profile), appointments: clean(appointments), records: clean(records), phoneByPatientId, patientById });
    }
    if (page === "therapist-profile") return res.json({ user, profile: clean(await TherapistProfile.findOne({ userId: user.id }).lean()) });
    return res.status(404).json({ error: "Unknown page data." });
  } catch (error) { return next(error); }
});

app.post("/api/actions/:action", requireUser(), async (req, res, next) => {
  try {
    const user = req.user; const d = req.body || {}; const fail = (error) => res.status(400).json({ error });
    const ok = (success = "Saved.") => res.json({ success });
    await connectToDatabase();
    switch (req.params.action) {
      case "save-mood": { const p = moodEntrySchema.safeParse({ moodScore: d.mood_score, notes: d.notes || "" }); if (!p.success) return fail(p.error.issues[0]?.message || "Choose a mood score from 1 to 10."); if (user.role !== "patient") return fail("Mood check-ins are available to patient accounts."); await MoodEntry.create({ patientId: user.id, moodScore: p.data.moodScore, moodLabel: moodLabels[p.data.moodScore - 1], notes: p.data.notes }); return ok("Mood entry saved."); }
      case "save-journal": { const title = String(d.title || "Journal entry").trim().slice(0, 160); const body = String(d.body || "").trim(); if (!body) return fail("Write something before saving."); if (body.length > 10000) return fail("Entries must be 10,000 characters or fewer."); if (user.role !== "patient") return fail("Private journals are available to patient accounts."); await JournalEntry.create({ patientId: user.id, title: title || "Journal entry", body }); return ok("Your private entry was saved."); }
      case "delete-journal": { if (!objectIdSchema.safeParse(d.id).success || user.role !== "patient") return ok(""); await JournalEntry.deleteOne({ _id: d.id, patientId: user.id }); return ok(""); }
      case "save-goal": { const p = goalSchema.safeParse({ title: d.title, description: d.description || "", dueOn: d.due_on || "" }); if (!p.success) return fail(p.error.issues[0]?.message || "Check the goal details and try again."); if (user.role !== "patient") return fail("Wellness goals are available to patient accounts."); await WellnessGoal.create({ patientId: user.id, ...p.data, dueOn: p.data.dueOn ? new Date(`${p.data.dueOn}T00:00:00`) : null }); return ok("Wellness goal added."); }
      case "update-goal": { const progress = Number(d.progress); if (!objectIdSchema.safeParse(d.id).success || !Number.isInteger(progress) || progress < 0 || progress > 100) return fail("Invalid goal progress."); if (user.role !== "patient") return fail("Only patient accounts can update goals."); await WellnessGoal.updateOne({ _id: d.id, patientId: user.id }, { $set: { progress, completedAt: progress === 100 ? new Date() : null } }); return ok(); }
      case "create-appointment": { const p = bookingSchema.safeParse({ therapistId: d.therapist_id, startsAt: d.starts_at, patientNote: d.patient_note || "", shareProfileWithTherapist: d.share_profile === "on" ? "on" : "", sharePhoneWithTherapist: d.share_phone === "on" ? "on" : "" }); if (!p.success) return fail("Choose a therapist and a valid appointment time."); if (user.role !== "patient") return fail("Only patient accounts can request consultations."); const start = new Date(p.data.startsAt); if (start.getTime() < Date.now() + 3600000 || start.getUTCSeconds() || start.getUTCMilliseconds()) return fail("Choose a time at least one hour from now."); const therapist = await TherapistProfile.findOne({ userId: p.data.therapistId, acceptingBookings: { $ne: false } }).lean(); if (!therapist) return fail("That therapist is not currently accepting requests."); const duration = therapist.sessionDurationMinutes; try { await Appointment.init(); await Appointment.create({ patientId: user.id, therapistId: p.data.therapistId, anonymousName: `${["Calm", "Bright", "Gentle", "Quiet", "Kind", "Hopeful", "Steady", "Brave"][randomInt(8)]} ${["Willow", "Robin", "Cedar", "River", "Dawn", "Sage", "Cloud", "Finch"][randomInt(8)]} ${randomInt(100, 1000)}`, startsAt: start, endsAt: new Date(start.getTime() + duration * 60000), durationMinutes: duration, patientNote: p.data.patientNote, shareProfileWithTherapist: p.data.shareProfileWithTherapist, sharePhoneWithTherapist: p.data.sharePhoneWithTherapist, slotKeys: Array.from({ length: duration }, (_, i) => new Date(start.getTime() + i * 60000)), active: true }); } catch (error) { if (error.code === 11000) return fail("This therapist is already booked for that time. Please choose another time."); throw error; } return ok("Consultation request sent. The session chat opens after acceptance at the scheduled start time."); }
      case "cancel-appointment": { if (user.role !== "patient" || !objectIdSchema.safeParse(d.id).success) return ok(""); await Appointment.updateOne({ _id: d.id, patientId: user.id, status: { $in: ["pending", "confirmed"] } }, { $set: { status: "cancelled", active: false, slotKeys: [] } }); return ok(); }
      case "update-profile": { const name = String(d.display_name || "").trim(); const u = usernameSchema.safeParse(d.username || ""); const phone = phoneNumberSchema.safeParse(d.phone_number || ""); if (name.length < 2 || name.length > 80) return fail("Name must be 2 to 80 characters."); if (!u.success) return fail(u.error.issues[0]?.message || "Enter a valid username."); if (!phone.success) return fail(phone.error.issues[0]?.message || "Enter a valid phone number with country code."); try { await User.updateOne({ _id: user.id }, { $set: { name, username: u.data, phoneNumber: phone.data, timezone: String(d.timezone || "UTC").trim().slice(0, 80) } }, { runValidators: true }); } catch (e) { if (e.code === 11000) return fail("That username is already taken. Choose another one."); throw e; } return ok("Profile updated."); }
      case "update-therapist-profile": { if (user.role !== "therapist") return fail("Only therapist accounts can edit this profile."); const form = { publicName: String(d.public_name || "").trim(), specialization: String(d.specialization || "").trim(), biography: String(d.biography || "").trim(), areasOfSupport: String(d.areas_of_support || "").trim(), therapeuticApproach: String(d.therapeutic_approach || "").trim(), languages: String(d.languages || "").trim(), firstSession: String(d.first_session || "").trim(), yearsExperience: Number(d.years_experience), sessionDurationMinutes: Number(d.session_duration), acceptingBookings: Boolean(d.accepting_bookings) }; if (form.publicName.length < 2 || form.publicName.length > 80 || form.specialization.length < 2 || form.specialization.length > 120) return fail("Enter a valid public name and specialization."); if (form.biography.length > 1200 || form.areasOfSupport.length > 400 || form.therapeuticApproach.length > 160 || form.languages.length > 160 || form.firstSession.length > 700) return fail("One or more profile fields exceed their character limit."); if (!Number.isInteger(form.yearsExperience) || form.yearsExperience < 0 || form.yearsExperience > 80 || ![15,30,45,50,60,90,120].includes(form.sessionDurationMinutes)) return fail("Choose valid experience and session duration values."); await TherapistProfile.findOneAndUpdate({ userId: user.id }, { $set: form }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }); await User.updateOne({ _id: user.id }, { $set: { name: form.publicName } }); return ok("Therapist profile updated."); }
      case "mark-resource": { if (user.role !== "patient" || !objectIdSchema.safeParse(d.resource_id).success) return ok(""); await ResourceProgress.findOneAndUpdate({ patientId: user.id, resourceId: d.resource_id }, { $set: { viewedAt: new Date(), completedAt: new Date() } }, { upsert: true, new: true, setDefaultsOnInsert: true }); return ok(); }
      case "save-exercise-progress": { const completion = Number(d.completion_percent); const minutes = Number(d.minutes_spent); if (user.role !== "patient" || !objectIdSchema.safeParse(d.assignment_id).success || !Number.isInteger(completion) || completion < 0 || completion > 100 || !Number.isInteger(minutes) || minutes < 0 || minutes > 10000) return fail("Invalid exercise progress."); await ExerciseAssignment.updateOne({ _id: d.assignment_id, patientId: user.id }, { $set: { completionPercent: completion }, $inc: { minutesSpent: minutes } }); return ok(); }
      case "assign-exercise": { if (user.role !== "patient" || !objectIdSchema.safeParse(d.exercise_id).success) return ok(""); const exercise = await Exercise.findOne({ _id: d.exercise_id, published: true }).select("_id").lean(); if (exercise) await ExerciseAssignment.updateOne({ patientId: user.id, exerciseId: d.exercise_id }, { $setOnInsert: { assignedBy: user.id } }, { upsert: true }); return ok(""); }
      case "send-message": { const p = messageSchema.safeParse({ appointmentId: d.appointment_id, body: d.body }); if (!p.success) return fail("Write a message before sending."); if (!["patient", "therapist"].includes(user.role)) return fail("Only consultation participants can message here."); const appointment = await Appointment.findOne({ _id: p.data.appointmentId, status: "confirmed", ...(user.role === "patient" ? { patientId: user.id } : { therapistId: user.id }) }).select("_id startsAt"); if (!appointment) return fail("The session chat opens after the therapist accepts the request."); if (appointment.startsAt > new Date()) return fail("The session chat will open at the scheduled start time."); await Message.create({ appointmentId: appointment._id, senderId: user.id, senderRole: user.role, body: p.data.body }); return ok("Message sent."); }
      case "therapist-appointment": { if (user.role !== "therapist") return fail("Sign in with a therapist account to continue."); const appointment = await Appointment.findOne({ _id: d.appointment_id, therapistId: user.id }); const nextStatus = String(d.status || ""); if (!appointment || !["confirmed", "rejected", "cancelled", "completed"].includes(nextStatus)) return fail("Appointment not found or invalid update."); const valid = appointment.status === "pending" && ["confirmed", "rejected", "cancelled"].includes(nextStatus) || appointment.status === "confirmed" && ["completed", "cancelled"].includes(nextStatus); if (!valid) return fail("This appointment can no longer be changed."); if (nextStatus === "completed" && appointment.endsAt > new Date()) return fail("You can mark this consultation complete after its scheduled end time."); appointment.status = nextStatus; if (["rejected", "cancelled", "completed"].includes(nextStatus)) { appointment.active = false; appointment.slotKeys = []; } await appointment.save(); return ok(`Appointment ${nextStatus}.`); }
      case "session-summary": { if (user.role !== "therapist") return fail("Only therapists can write session summaries."); const title = String(d.title || "").trim().slice(0, 160); const summary = String(d.summary || "").trim(); const duration = Number(d.duration_minutes); const appointment = await Appointment.findOne({ _id: d.appointment_id, therapistId: user.id, status: { $in: ["confirmed", "completed"] } }).select("_id"); if (!appointment || title.length < 2 || !summary || summary.length > 5000 || !Number.isInteger(duration) || duration < 0 || duration > 300) return fail("Enter a title, summary, and duration from 0 to 300 minutes."); await SessionRecord.findOneAndUpdate({ appointmentId: d.appointment_id }, { $set: { therapistId: user.id, title, summary, durationMinutes: duration, patientAuthorized: Boolean(d.patient_authorized) } }, { upsert: true, new: true, runValidators: true }); return ok(d.patient_authorized ? "Summary saved and shared with the patient." : "Private therapist summary saved."); }
      case "update-password": { const current = String(d.current_password || ""); const password = String(d.password || ""); if (password.length < 10 || password.length > 128) return fail("Use a password with 10 to 128 characters."); if (password !== String(d.confirmation || "")) return fail("Those passwords do not match."); const account = await User.findById(user.id).select("+passwordHash"); if (!account || !await bcrypt.compare(current, account.passwordHash)) return fail("Your current password is incorrect."); account.passwordHash = await bcrypt.hash(password, 12); await account.save(); return ok("Password updated."); }
      case "delete-account": { if (String(d.confirmation || "").trim() !== "DELETE") return fail('Type "DELETE" exactly to confirm.'); const account = await User.findById(user.id).select("+passwordHash"); if (!account || !await bcrypt.compare(String(d.password || ""), account.passwordHash)) return fail("Your current password is incorrect."); const appts = await Appointment.find({ $or: [{ patientId: user.id }, { therapistId: user.id }] }).select("_id").lean(); const apptIds = appts.map((a) => a._id); const session = await User.startSession(); try { await session.withTransaction(async () => { await Message.deleteMany({ $or: [{ senderId: user.id }, { appointmentId: { $in: apptIds } }] }, { session }); await SessionRecord.deleteMany({ $or: [{ therapistId: user.id }, { appointmentId: { $in: apptIds } }] }, { session }); await Appointment.deleteMany({ $or: [{ patientId: user.id }, { therapistId: user.id }] }, { session }); await Promise.all([MoodEntry.deleteMany({ patientId: user.id }, { session }), WellnessGoal.deleteMany({ patientId: user.id }, { session }), JournalEntry.deleteMany({ patientId: user.id }, { session }), ResourceProgress.deleteMany({ patientId: user.id }, { session }), ExerciseAssignment.deleteMany({ patientId: user.id }, { session }), TherapistProfile.deleteOne({ userId: user.id }, { session }), User.deleteOne({ _id: user.id }, { session })]); }); } finally { await session.endSession(); } clearSessionCookie(res); return ok("Account deleted."); }
      default: return res.status(404).json({ error: "Unknown action." });
    }
  } catch (error) { return next(error); }
});

app.use(express.static(path.resolve(here, "../dist")));
app.get("*splat", (_req, res, next) => {
  if (_req.path.startsWith("/api/")) return next();
  return res.sendFile(path.resolve(here, "../dist/index.html"));
});
app.use((error, _req, res, next) => {
  void next;
  console.error(error?.message || error);
  const status = error?.message?.includes("MONGODB_URI") ? 503 : 500;
  res.status(status).json({ error: status === 503 ? error.message : "Something went wrong. Please try again." });
});

const port = Number(process.env.API_PORT || 3001);
app.listen(port, () => console.log(`MindEase API listening on http://localhost:${port}`));
