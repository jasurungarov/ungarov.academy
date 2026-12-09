import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import User from "@/database/user.model";
import Notification from "@/database/notification.model";
import { connectToDatabase } from "@/lib/mongoose";

const profileFields = "clerkId fullName picture email role isAdmin customerId";

// Repair missing profiles using only the verified current Clerk identity.
// Never attach a different Clerk ID to an existing account or assign privileges.
export async function ensureCurrentProfile(expectedClerkId: string) {
  const { userId } = await auth();
  if (!userId || userId !== expectedClerkId) return null;

  await connectToDatabase();
  const existing = await User.findOne({ clerkId: userId }).select(profileFields);
  if (existing) return existing;

  const clerkUser = await currentUser();
  const primaryEmail = clerkUser?.emailAddresses.find(
    address => address.id === clerkUser.primaryEmailAddressId
  );
  if (!clerkUser || clerkUser.id !== userId ||
      !primaryEmail?.emailAddress || primaryEmail.verification?.status !== "verified") {
    console.warn("[auth:profile] provisioning skipped", { reason: "verified-primary-email-required" });
    return null;
  }

  const email = primaryEmail.emailAddress;
  const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim();
  const session = await User.db.startSession();
  let conflict = false;
  let created = false;

  try {
    await session.withTransaction(async () => {
      conflict = false;
      created = false;
      if (await User.exists({ clerkId: userId }).session(session)) return;
      if (await User.exists({ email, clerkId: { $ne: userId } })
        .collation({ locale: "en", strength: 2 }).session(session)) {
        conflict = true;
        return;
      }
      await User.create([{
        clerkId: userId,
        email,
        fullName: fullName || email.split("@")[0],
        picture: clerkUser.imageUrl,
        role: "user",
        isAdmin: false,
        approvedInstructor: false,
      }], { session });
      await Notification.create([{ user: userId, message: "messageWelcome" }], { session });
      created = true;
    });
  } catch (error) {
    // A verified webhook or another request may have created this same identity.
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      const concurrent = await User.findOne({ clerkId: userId }).select(profileFields);
      if (concurrent) return concurrent;
    }
    throw error;
  } finally {
    await session.endSession();
  }

  if (conflict) {
    console.warn("[auth:profile] provisioning skipped", { reason: "existing-email-mapping-requires-review" });
    return null;
  }
  if (created) console.info("[auth:profile] created missing standard profile", { database: User.db.name });
  return User.findOne({ clerkId: userId }).select(profileFields);
}
