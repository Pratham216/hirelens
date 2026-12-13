/**
 * Local development seed: adds 10 hirelens.com teammates to the organisation of
 * an existing account, so the chat sidebar has people to talk to.
 *
 *   pnpm seed:teammates                      # joins pratham@hirelens.com's organisation
 *   pnpm seed:teammates someone@hirelens.com # joins that account's organisation
 *
 * Safe to run again: accounts that already exist are left as they are.
 * Every seeded account signs in with the shared test password below.
 * These are synthetic people for local testing only — never run against production.
 */
import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

/** Test password for every seeded account (local development only). */
export const SEED_TEAMMATE_PASSWORD = "HireLensTeam#2026";

const TEAMMATES: Array<{ firstName: string; lastName: string; role: "admin" | "recruiter" | "viewer" }> = [
  { firstName: "Aarav", lastName: "Mehta", role: "admin" },
  { firstName: "Ishita", lastName: "Rao", role: "recruiter" },
  { firstName: "Kabir", lastName: "Malhotra", role: "recruiter" },
  { firstName: "Ananya", lastName: "Iyer", role: "recruiter" },
  { firstName: "Rohan", lastName: "Kapoor", role: "recruiter" },
  { firstName: "Saanvi", lastName: "Desai", role: "recruiter" },
  { firstName: "Vivaan", lastName: "Reddy", role: "recruiter" },
  { firstName: "Myra", lastName: "Joshi", role: "recruiter" },
  { firstName: "Arjun", lastName: "Nair", role: "viewer" },
  { firstName: "Diya", lastName: "Chatterjee", role: "viewer" },
];

async function main() {
  const anchorEmail = (process.argv[2] || "pratham@hirelens.com").toLowerCase();
  const uri =
    process.env.MONGODB_URI ||
    "mongodb://docdbuser:docdbpass123@127.0.0.1:10260/hirelens?authSource=admin&directConnection=true";
  await mongoose.connect(uri, {
    retryWrites: false,
    tls: process.env.DOCUMENTDB_SSL === "true",
    tlsCAFile: process.env.DOCUMENTDB_SSL_CA_PATH,
  });
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("No database connection");
  }
  const users = db.collection("users");
  const userHrs = db.collection("userhrs");

  const anchor = await users.findOne({ email: anchorEmail });
  const anchorHr = anchor ? await userHrs.findOne({ userId: anchor._id }) : null;
  if (!anchorHr?.organisationId) {
    throw new Error(`${anchorEmail} has no organisation to join`);
  }
  const organisationId = anchorHr.organisationId;
  const passwordHash = await bcrypt.hash(SEED_TEAMMATE_PASSWORD, 10);

  let created = 0;
  for (const mate of TEAMMATES) {
    const email = `${mate.firstName}.${mate.lastName}@hirelens.com`.toLowerCase();
    if (await users.findOne({ email })) {
      console.log(`exists   ${email}`);
      continue;
    }
    const now = new Date();
    const { insertedId } = await users.insertOne({
      email,
      password: passwordHash,
      is_verified: true,
      active_session_id: null,
      createdAt: now,
      updatedAt: now,
    });
    await userHrs.insertOne({
      userId: insertedId,
      organisationId,
      firstName: mate.firstName,
      lastName: mate.lastName,
      role: mate.role,
      createdAt: now,
      updatedAt: now,
    });
    created += 1;
    console.log(`created  ${email} (${mate.role})`);
  }
  console.log(`\n${created} created, ${TEAMMATES.length - created} already there.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await mongoose.disconnect();
  process.exit(1);
});
