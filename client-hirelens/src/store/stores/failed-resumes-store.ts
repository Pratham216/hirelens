const DB_NAME = "hirelens-failed-resumes";
const STORE_NAME = "failed-resumes";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

interface FailedResumeEntry {
  file: File;
  error: string;
}

export interface FailedResumesPayload {
  jobId: string;
  jobTitle: string;
  entries: FailedResumeEntry[];
  timestamp: number;
}

export async function saveFailedResumes(
  payload: FailedResumesPayload
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const req = tx
      .objectStore(STORE_NAME)
      .put(payload, `failed-resumes-${payload.jobId}`);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function getFailedResumes(
  jobId: string
): Promise<FailedResumesPayload | null> {
  const db = await openDb();
  const key = `failed-resumes-${jobId}`;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(key);

    getReq.onsuccess = () => {
      const result = getReq.result as FailedResumesPayload | undefined;
      resolve(result ?? null);
    };
    getReq.onerror = () => reject(getReq.error);
    tx.oncomplete = () => db.close();
  });
}

export async function clearFailedResumes(jobId: string): Promise<void> {
  const db = await openDb();
  const key = `failed-resumes-${jobId}`;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const delReq = store.delete(key);

    delReq.onsuccess = () => resolve();
    delReq.onerror = () => reject(delReq.error);
    tx.oncomplete = () => db.close();
  });
}
