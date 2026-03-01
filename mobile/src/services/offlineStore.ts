import { openDB } from 'idb';
import { Asset, PendingSyncItem, WorkOrder } from '../types';

const DB_NAME = 'medassets-mobile-db';
const DB_VERSION = 1;

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('workOrders')) {
      db.createObjectStore('workOrders', { keyPath: 'id' });
    }
    if (!db.objectStoreNames.contains('assets')) {
      db.createObjectStore('assets', { keyPath: 'id' });
    }
    if (!db.objectStoreNames.contains('pendingSync')) {
      db.createObjectStore('pendingSync', { keyPath: 'id' });
    }
  },
});

export const saveWorkOrders = async (orders: WorkOrder[]) => {
  const db = await dbPromise;
  const tx = db.transaction('workOrders', 'readwrite');
  for (const order of orders) {
    await tx.store.put(order);
  }
  await tx.done;
};

export const getWorkOrders = async () => {
  const db = await dbPromise;
  return db.getAll('workOrders');
};

export const saveWorkOrderDetail = async (order: WorkOrder) => {
  const db = await dbPromise;
  await db.put('workOrders', order);
};

export const getWorkOrderDetail = async (id: string) => {
  const db = await dbPromise;
  return db.get('workOrders', id);
};

export const saveAsset = async (asset: Asset) => {
  const db = await dbPromise;
  await db.put('assets', asset);
};

export const getAsset = async (id: string) => {
  const db = await dbPromise;
  return db.get('assets', id);
};

export const addPendingSync = async (item: PendingSyncItem) => {
  const db = await dbPromise;
  await db.put('pendingSync', item);
};

export const listPendingSync = async () => {
  const db = await dbPromise;
  return db.getAll('pendingSync');
};

export const removePendingSync = async (id: string) => {
  const db = await dbPromise;
  await db.delete('pendingSync', id);
};

export const getPendingCount = async () => {
  const db = await dbPromise;
  const all = await db.getAll('pendingSync');
  return all.length;
};
