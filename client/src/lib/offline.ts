import { openDB, DBSchema, IDBPDatabase } from "idb";

interface StayRootedDB extends DBSchema {
  developments: {
    key: string;
    value: any;
  };
  queuedSignatures: {
    key: string;
    value: {
      id: string;
      petitionId: string;
      signerLabel: string;
      neighborhoodId: string;
      comment?: string;
      timestamp: number;
    };
  };
}

let db: IDBPDatabase<StayRootedDB> | null = null;

export async function initDB() {
  if (db) return db;

  db = await openDB<StayRootedDB>("stayrooted-db", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("developments")) {
        db.createObjectStore("developments");
      }
      if (!db.objectStoreNames.contains("queuedSignatures")) {
        db.createObjectStore("queuedSignatures", { keyPath: "id" });
      }
    },
  });

  return db;
}

// Cache developments for offline viewing
export async function cacheDevelopments(developments: any[]) {
  const database = await initDB();
  const tx = database.transaction("developments", "readwrite");
  
  for (const dev of developments) {
    await tx.store.put(dev, dev.id);
  }
  
  await tx.done;
}

export async function getCachedDevelopments() {
  const database = await initDB();
  const keys = await database.getAllKeys("developments");
  const developments = await Promise.all(
    keys.map((key) => database.get("developments", key))
  );
  return developments;
}

// Queue signatures for offline support
export async function queueSignature(signature: {
  petitionId: string;
  signerLabel: string;
  neighborhoodId: string;
  comment?: string;
}) {
  const database = await initDB();
  const id = `sig_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  await database.put("queuedSignatures", {
    id,
    ...signature,
    timestamp: Date.now(),
  });
  
  return id;
}

export async function getQueuedSignatures() {
  const database = await initDB();
  return await database.getAll("queuedSignatures");
}

export async function removeQueuedSignature(id: string) {
  const database = await initDB();
  await database.delete("queuedSignatures", id);
}

export async function syncQueuedSignatures() {
  const queued = await getQueuedSignatures();
  const syncedPetitionIds = new Set<string>();
  
  for (const sig of queued) {
    try {
      const response = await fetch(`/api/petitions/${sig.petitionId}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petitionId: sig.petitionId,
          signerLabel: sig.signerLabel,
          neighborhoodId: sig.neighborhoodId,
          comment: sig.comment,
        }),
      });
      
      if (response.ok) {
        await removeQueuedSignature(sig.id);
        syncedPetitionIds.add(sig.petitionId);
      }
    } catch (error) {
      console.error("Failed to sync signature:", error);
    }
  }
  
  // Dispatch custom event to notify UI components of sync completion
  if (syncedPetitionIds.size > 0) {
    window.dispatchEvent(new CustomEvent('signatures-synced', { 
      detail: { petitionIds: Array.from(syncedPetitionIds) }
    }));
  }
}

// Online/Offline detection
export function setupOfflineSync() {
  window.addEventListener("online", async () => {
    console.log("Back online - syncing queued actions");
    await syncQueuedSignatures();
  });

  window.addEventListener("focus", async () => {
    if (navigator.onLine) {
      await syncQueuedSignatures();
    }
  });
}
