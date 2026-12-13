import type { ClientSession } from "mongoose";
import mongoose from "mongoose";

let supportsTransactions: Promise<boolean> | null = null;

/** Transactions need a replica set or mongos; a plain local mongod has neither. */
function detectTransactionSupport(): Promise<boolean> {
  if (!supportsTransactions) {
    const db = mongoose.connection.db;
    supportsTransactions = db
      ? db
          .admin()
          .command({ hello: 1 })
          .then(
            (hello) => Boolean(hello.setName) || hello.msg === "isdbgrid",
            () => false
          )
      : Promise.resolve(false);
  }
  return supportsTransactions;
}

/**
 * Runs `work` in a transaction when the database supports one; otherwise runs it
 * without a session so local development on a standalone mongod still works.
 */
export async function runInTransaction<T>(
  work: (session: ClientSession | undefined) => Promise<T>
): Promise<T> {
  if (await detectTransactionSupport()) {
    return mongoose.connection.transaction((session) => work(session));
  }
  return work(undefined);
}
