import mongoose from "mongoose";
import connectToDatabase from "../src/lib/mongodb.js";
import Exercise from "../src/models/Exercise.js";
import Resource from "../src/models/Resource.js";

const resources = [
  {
    title: "A short mood check-in",
    description: "A few questions to help you notice what is present for you today.",
    category: "Self-reflection",
    body: "Take a moment to pause. What feeling is easiest to name right now? What has taken up most of your attention today? Is there one thing you need more of, or less of, in this moment? There is no right answer, and you can leave any question blank. A check-in is simply a note for you; it is not a diagnosis or a score of how well you are doing.",
  },
  {
    title: "A private journaling prompt",
    description: "Use a prompt when you want to write but are not sure where to start.",
    category: "Journaling",
    body: "Try one of these prompts: What stood out to me today? What felt easier or harder than I expected? What would I like to remember about this week? What is one small thing I can do to make tomorrow feel more manageable? Write as much or as little as you like. Your journal is private to your MindEase account.",
  },
  {
    title: "Preparing for a therapist conversation",
    description: "Simple ways to make an appointment feel more comfortable and useful to you.",
    category: "Therapy support",
    body: "Before a conversation, you might note what you would like help with, a question you want to ask, or anything you would prefer the therapist to know. You do not need to prepare a perfect explanation. You can ask about the therapist's approach, share what feels comfortable, and say when you want to pause or change topics. You decide what to share.",
  },
  {
    title: "Choosing a small personal goal",
    description: "Turn a broad intention into one modest step that fits your life right now.",
    category: "Goal setting",
    body: "Choose something that matters to you, then make the next step small and specific. For example, instead of 'take better care of myself,' you could choose 'take a five-minute break after lunch twice this week.' Pick a time or reminder only if it helps. Goals can change as your needs change; adjusting one is part of the process, not a failure.",
  },
  {
    title: "Making a personal support note",
    description: "Write down the people and practical steps you may want to reach for during a difficult day.",
    category: "Support planning",
    body: "If it feels useful, note one person you trust, a place where you feel more settled, and one practical task that can wait until later. You may also write down what kind of support you prefer, such as company, quiet, or help with a specific task. MindEase is not an emergency service. If you are in immediate danger, contact local emergency services or a crisis service in your area.",
  },
];

const exercises = [
  {
    title: "A gentle breathing pause",
    description: "Take a brief pause and notice your breathing without trying to change it.",
    category: "Mindfulness",
    instructions: [
      "Sit or stand in a comfortable position, with your eyes open or closed.",
      "Notice one or two natural breaths. There is no need to breathe deeply or hold your breath.",
      "When your attention wanders, gently bring it back to the next breath or to the sounds around you.",
      "Stop whenever you like. If focusing on breathing feels uncomfortable, choose another point of attention.",
    ],
  },
  {
    title: "Notice your surroundings",
    description: "Use your senses to pay attention to the place you are in right now.",
    category: "Grounding",
    instructions: [
      "Look around and name a few things you can see.",
      "Notice a sound, a texture, and a point of contact such as your feet on the floor.",
      "Take your time; you do not need to find a particular feeling or result.",
      "If this feels distracting or unpleasant, stop and choose a different activity.",
    ],
  },
  {
    title: "Write one gratitude note",
    description: "Record one ordinary or meaningful thing you appreciated today.",
    category: "Journaling",
    instructions: [
      "Think of one moment, person, object, or experience you appreciated.",
      "Write one or two sentences about what you noticed and why it mattered to you.",
      "Keep it private or add it to your journal if you want to remember it.",
    ],
  },
  {
    title: "Take a gentle movement break",
    description: "Choose a small movement that feels comfortable for your body today.",
    category: "Daily routine",
    instructions: [
      "Choose a comfortable option, such as standing up, rolling your shoulders, or taking a short walk.",
      "Move at your own pace and keep the movement easy.",
      "Stop if you feel pain, dizziness, or discomfort. You can also skip this practice.",
    ],
  },
];

try {
  await connectToDatabase();
  for (const resource of resources) {
    await Resource.updateOne({ title: resource.title }, { $setOnInsert: { ...resource, published: true } }, { upsert: true });
  }
  for (const exercise of exercises) {
    await Exercise.updateOne({ title: exercise.title }, { $setOnInsert: { ...exercise, published: true } }, { upsert: true });
  }
  console.log(`Content library ready: ${resources.length} resources and ${exercises.length} exercises.`);
} catch (error) {
  console.error(`Could not seed the content library (${error?.name || "Error"}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
