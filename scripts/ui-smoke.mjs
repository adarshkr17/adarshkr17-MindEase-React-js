import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const baseURL = process.env.UI_BASE_URL || "http://localhost:5173";
const screenshotDir = fileURLToPath(new URL("../.artifacts/ui-smoke/", import.meta.url));
await mkdir(screenshotDir, { recursive: true });

const patient = { id: "65f000000000000000000001", name: "Jamie Patient", username: "jamie", phoneNumber: "+919876543210", email: "jamie@example.test", role: "patient", timezone: "Asia/Kolkata" };
const therapist = { ...patient, id: "65f000000000000000000002", name: "Alex Therapist", username: "alex", role: "therapist" };
const emptyDashboard = { displayName: patient.name, moods: [], goals: [], appointments: [], completedSessions: 0, exercises: [], completedResources: [], records: [], connected: true, averageMood: 0 };

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(7000);
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

await page.route("**/api/data/**", async (route) => {
  const url = new URL(route.request().url());
  const key = url.pathname.split("/").at(-1);
  const body = {
    home: { user: page.url().includes("/reset-password") ? patient : null },
    help: { user: null },
    settings: { user: patient, profile: { display_name: patient.name, username: patient.username, phone_number: patient.phoneNumber, role: patient.role, timezone: patient.timezone } },
    mood: { entries: [] }, journal: { entries: [] }, goals: { goals: [] },
    progress: { moods: [], goals: [], sessions: 0, exerciseCount: 0, average: 0, completedGoals: 0, days: [] },
    sessions: { records: [] }, resources: { resources: [], completed: [] },
    exercises: { assignments: [], catalog: [] }, appointments: { therapists: [{ user_id: "65f000000000000000000020", public_name: "Alex Therapist", specialization: "Stress support" }], appointments: [] },
    therapists: { user: null, query: "", therapists: [] },
    dashboard: { user: patient, data: emptyDashboard },
    messages: { user: patient, appointments: [], messages: [], therapists: [] },
    consultation: { user: patient, appointment: { _id: "65f000000000000000000010", startsAt: new Date().toISOString(), status: "confirmed" }, messages: [], therapist: { publicName: "Alex Therapist" } },
    therapist: { user: therapist, profile: null, appointments: [], records: [], phoneByPatientId: {} },
    "therapist-profile": { user: therapist, profile: null },
  }[key] || {};
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
});
await page.route("**/api/auth/login", (route) => route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "We couldn't sign you in with those details." }) }));
await page.route("**/api/auth/register", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) }));
await page.route("**/api/actions/**", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: "Saved." }) }));

try {
  console.log("Checking auth and registration flows...");
  await page.goto(baseURL);
  await page.getByRole("link", { name: /sign in/i }).first().click();
  await page.waitForURL("**/login");
  await page.getByLabel("Email address").fill("jamie@example.test");
  await page.getByLabel("Password", { exact: true }).fill("not-a-real-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("alert").waitFor();
  assert.match(await page.locator("body").innerText(), /couldn't sign you in/i);

  await page.goto(`${baseURL}/register`);
  await page.getByLabel("Name", { exact: true }).fill("Jamie Patient");
  await page.getByLabel("Username").fill("jamie_patient");
  await page.getByLabel("Phone number").fill("+919876543210");
  await page.getByRole("radio", { name: /therapist/i }).check();
  await page.getByLabel("Specialization").fill("Stress support");
  await page.getByLabel("Email address").fill("jamie@example.test");
  await page.getByLabel("Password", { exact: true }).fill("a-long-test-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL((url) => url.pathname === "/login" && url.searchParams.get("registered") === "1");
  await page.getByRole("heading", { name: "Sign in to MindEase" }).waitFor();
  assert.match(await page.locator("body").innerText(), /account is ready/i);

  const routes = [
    ["/", /care for your mind/i], ["/login", /sign in to mindease/i], ["/register", /create your account/i],
    ["/forgot-password", /password help/i], ["/reset-password", /change your password/i], ["/setup", /connect your wellness space/i], ["/help", /help and support/i],
    ["/therapists", /find a therapist/i], ["/dashboard", /glad to have you back/i], ["/mood", /mood tracking/i],
    ["/journal", /private journal/i], ["/goals", /wellness goals/i], ["/progress", /your progress/i],
    ["/sessions", /session records/i], ["/resources", /learning resources/i], ["/exercises", /wellness exercises/i],
    ["/settings", /profile and settings/i], ["/appointments", /appointments/i], ["/messages", /private chats/i],
    ["/consultation/65f000000000000000000010", /private text consultation/i], ["/therapist", /therapist dashboard/i],
    ["/therapist/profile", /public therapist profile/i], ["/auth/callback", /sign in to mindease/i],
  ];
  for (const [path, heading] of routes) {
    await page.goto(`${baseURL}${path}`);
    await page.getByText(heading).first().waitFor({ timeout: 5000 });
  }
  console.log("Checking wellness and appointment forms...");

  await page.goto(`${baseURL}/mood`);
  await page.locator('select[name="mood_score"]').selectOption("8");
  await page.locator('textarea[name="notes"]').fill("A little calmer today.");
  await page.getByRole("button", { name: "Save mood entry" }).click();
  await page.locator(".action-message.success").waitFor();

  await page.goto(`${baseURL}/journal`);
  await page.locator('input[name="title"]').fill("A note for today");
  await page.locator('textarea[name="body"]').fill("I took a short walk and felt better.");
  await page.getByRole("button", { name: "Save private entry" }).click();
  await page.locator(".action-message.success").waitFor();

  await page.goto(`${baseURL}/appointments`);
  await page.locator('select[name="therapist_id"]').selectOption("65f000000000000000000020");
  const future = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const localDateTime = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, "0")}-${String(future.getDate()).padStart(2, "0")}T10:00`;
  await page.locator('input[name="starts_at"]').fill(localDateTime);
  await page.getByRole("button", { name: "Request consultation" }).click();
  await page.locator(".action-message.success").waitFor();

  await page.goto(`${baseURL}/dashboard`);
  await page.getByRole("button", { name: "Month" }).click();
  await page.screenshot({ path: `${screenshotDir}/desktop-dashboard.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL);
  const mobileWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(mobileWidth <= 391, `Mobile landing page overflows horizontally (${mobileWidth}px).`);
  await page.screenshot({ path: `${screenshotDir}/mobile-landing.png`, fullPage: true });

  assert.deepEqual(pageErrors, [], `Browser page errors: ${pageErrors.join(" | ")}`);
  console.log(`UI smoke checks passed: ${routes.length} routes, login/register plus mood/journal/appointment form interactions, dashboard chart control, mobile landing layout.`);
  console.log(`Screenshots: ${screenshotDir}`);
} finally {
  await browser.close();
}
