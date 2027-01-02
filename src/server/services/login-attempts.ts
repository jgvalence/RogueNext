import { createHmac, randomUUID } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { env } from "@/lib/env";

const WINDOW_MS = 15 * 60 * 1000;
const PREFIX = "login:";

/**
 * Wrong passwords allowed in 15 minutes. The first limit stops someone who
 * guesses; the others are wider, so that nobody can lock a player out easily
 * and a shared connection is not blocked by one forgetful person.
 */
const MAX_BY_DEVICE = 10;
const MAX_BY_ACCOUNT = 50;
const MAX_BY_ADDRESS = 60;

interface LoginSource {
  username: string;
  address: string;
}

/** Nothing readable is stored: neither the username nor the address. */
const toIdentifier = (...parts: string[]) =>
  PREFIX +
  createHmac("sha256", env.NEXTAUTH_SECRET)
    .update(JSON.stringify(parts))
    .digest("hex");

const getLimits = ({ username, address }: LoginSource) => ({
  device: {
    identifier: toIdentifier("device", username, address),
    max: MAX_BY_DEVICE,
  },
  account: {
    identifier: toIdentifier("account", username),
    max: MAX_BY_ACCOUNT,
  },
  address: {
    identifier: toIdentifier("address", address),
    max: MAX_BY_ADDRESS,
  },
});

/**
 * Counts this attempt before the password is checked, so that many attempts
 * sent at once cannot slip through. Uses the verification table, which nothing
 * else fills: one line per attempt, gone after 15 minutes.
 */
export async function reserveLoginAttempt(
  source: LoginSource
): Promise<boolean> {
  const limits = Object.values(getLimits(source));
  const now = new Date();
  const expires = new Date(now.getTime() + WINDOW_MS);
  const attempts = limits.map(({ identifier }) => ({
    identifier,
    token: randomUUID(),
    expires,
  }));
  await prisma.verificationToken.deleteMany({
    where: { identifier: { startsWith: PREFIX }, expires: { lt: now } },
  });
  await prisma.verificationToken.createMany({ data: attempts });
  const counts = await Promise.all(
    limits.map(({ identifier }) =>
      prisma.verificationToken.count({ where: { identifier } })
    )
  );
  const isAllowed = counts.every((count, index) => count <= limits[index]!.max);
  // A refused attempt is not counted: trying again never makes the wait longer.
  if (!isAllowed)
    await prisma.verificationToken.deleteMany({
      where: { token: { in: attempts.map(({ token }) => token) } },
    });
  return isAllowed;
}

/** The right password clears what its player got wrong before. */
export async function clearLoginAttempts(source: LoginSource): Promise<void> {
  const { device, account } = getLimits(source);
  await prisma.verificationToken.deleteMany({
    where: { identifier: { in: [device.identifier, account.identifier] } },
  });
}
