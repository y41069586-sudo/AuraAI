import bcrypt from "bcryptjs";
import { db, initDb } from "./index.js";
import { Users, bootstrapUser } from "../services/repos.js";
import { now } from "../utils/ids.js";

async function seed() {
  initDb();

  const adminEmail = "admin@aura.ai";
  if (!Users.byEmail(adminEmail)) {
    const admin = Users.create({
      email: adminEmail,
      passwordHash: await bcrypt.hash("AuraAdmin123!", 12),
      role: "admin",
      emailVerified: true,
    });
    bootstrapUser(admin, "AURA Admin");
    // eslint-disable-next-line no-console
    console.log(`Seeded admin: ${adminEmail} / AuraAdmin123!`);
  }

  const demoEmail = "demo@aura.ai";
  if (!Users.byEmail(demoEmail)) {
    const demo = Users.create({
      email: demoEmail,
      passwordHash: await bcrypt.hash("AuraDemo123!", 12),
      emailVerified: true,
    });
    bootstrapUser(demo, "Demo User");
    db.prepare("UPDATE profiles SET username = ?, style_preferences = ?, updated_at = ? WHERE user_id = ?").run(
      "demo_aura",
      JSON.stringify(["Quiet Luxury", "Minimalist", "Smart Casual"]),
      now(),
      demo.id,
    );
    // eslint-disable-next-line no-console
    console.log(`Seeded demo: ${demoEmail} / AuraDemo123!`);
  }

  // eslint-disable-next-line no-console
  console.log("Seed complete.");
}

seed();
