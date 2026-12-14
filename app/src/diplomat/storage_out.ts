import { openDB, type IDBPDatabase } from 'idb';
import type { SaveEnvelopeV1 } from '../wire/saveEnvelope';

const DB_NAME = 'lords-of-hellas-companion';
const DB_VERSION = 1;
const SESSIONS_STORE = 'sessions';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(SESSIONS_STORE)) {
          db.createObjectStore(SESSIONS_STORE, { keyPath: 'sessionId' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveEnvelopeToIdb(envelope: SaveEnvelopeV1): Promise<void> {
  const db = await getDb();
  await db.put(SESSIONS_STORE, envelope);
}

export async function listEnvelopesFromIdb(): Promise<readonly unknown[]> {
  const db = await getDb();
  return db.getAll(SESSIONS_STORE);
}
