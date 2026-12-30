import { MongoClient, type Db } from "mongodb";

import { report } from "@/lib/server/report";

let clientPromise: Promise<MongoClient> | undefined;
let initialization: Promise<void> | undefined;

export async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MongoDB is not configured. Add MONGODB_URI to your environment.");
  }

  if (!clientPromise) {
    clientPromise = new MongoClient(uri).connect().catch((error: unknown) => {
      clientPromise = undefined;
      throw error;
    });
  }

  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "mathsmock");
}

/** Creates the indexes once per server process. */
export function initializeDatabase(db: Db): Promise<void> {
  initialization ??= createIndexes(db).catch((error: unknown) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}

async function createIndexes(db: Db): Promise<void> {
  const unique = { unique: true };
  await Promise.all([
    db.collection("questions").createIndexes([{ key: { id: 1 }, ...unique }, { key: { orgId: 1 } }]),
    db.collection("organizations").createIndexes([{ key: { id: 1 }, ...unique }, { key: { code: 1 }, ...unique }]),
    db.collection("staff").createIndexes([{ key: { id: 1 }, ...unique }, { key: { email: 1 }, ...unique }, { key: { orgId: 1 } }]),
    db.collection("classes").createIndexes([{ key: { id: 1 }, ...unique }, { key: { orgId: 1 } }]),
    db.collection("students").createIndexes([{ key: { id: 1 }, ...unique }, { key: { loginId: 1 }, ...unique }, { key: { orgId: 1, classIds: 1 } }]),
    db.collection("exams").createIndexes([{ key: { id: 1 }, ...unique }, { key: { orgId: 1, classIds: 1 } }]),
    db.collection("attempts").createIndexes([
      { key: { id: 1 } },
      { key: { orgId: 1, createdAt: -1 } },
      { key: { studentId: 1, createdAt: -1 } },
      { key: { examId: 1 } },
      { key: { status: 1, endsAt: 1 } },
      { key: { sitting: 1 }, unique: true, partialFilterExpression: { sitting: { $exists: true } } },
    ]),
    db.collection("messages").createIndexes([{ key: { studentId: 1, createdAt: 1 } }, { key: { orgId: 1, staffId: 1 } }]),
    db.collection("images").createIndexes([{ key: { id: 1 }, ...unique }, { key: { orgId: 1 } }]),
    db.collection("invoices").createIndexes([{ key: { id: 1 }, ...unique }, { key: { number: 1 }, ...unique }, { key: { orgId: 1, createdAt: -1 } }, { key: { references: 1 } }]),
    ...["platform", "counters", "errors", "backups"].map((name) => db.collection(name).createIndexes([{ key: { id: 1 }, ...unique }])),
    ...["sessions", "invites", "throttles"].map((name) =>
      db.collection(name).createIndexes([
        { key: { [name === "throttles" ? "key" : "tokenHash"]: 1 }, ...unique },
        { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
      ])),
  ]);
}

export function databaseErrorResponse(error: unknown, where: string): Response {
  if (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_")
  ) {
    throw error;
  }
  report(error, where);
  const message =
    error instanceof Error && error.message.startsWith("MongoDB is not configured")
      ? error.message
      : "Something went wrong on our side. Try again in a moment.";
  return Response.json({ error: message }, { status: 503 });
}
