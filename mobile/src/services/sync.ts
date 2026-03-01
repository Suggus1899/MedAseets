import {
  addChecklistItem,
  addWorkOrderDocument,
  updateChecklistItem,
  updateWorkOrder,
} from './api';
import { PendingSyncItem, WorkOrderChecklistItem, WorkOrderDocument } from '../types';
import { listPendingSync, removePendingSync } from './offlineStore';

const normalizeChecklistItem = (item: WorkOrderChecklistItem) => ({
  description: item.description,
  isCompleted: item.isCompleted,
  order: item.order,
});

const normalizeDocument = (document: WorkOrderDocument) => ({
  fileName: document.fileName,
  fileUrl: document.fileUrl,
  fileType: document.fileType,
  description: document.description,
});

export const syncPendingItems = async () => {
  const pending = await listPendingSync();

  for (const item of pending) {
    try {
      if (item.type === 'COMPLETE_WORK_ORDER') {
        const { workOrderId, completedAt, observations, checklist, documents } = item.payload;

        await updateWorkOrder(workOrderId, {
          status: 'COMPLETED',
          completedAt,
          observations,
        });

        for (const checklistItem of checklist) {
          if (checklistItem.id) {
            await updateChecklistItem(
              workOrderId,
              checklistItem.id,
              normalizeChecklistItem(checklistItem),
            );
          } else {
            await addChecklistItem(workOrderId, normalizeChecklistItem(checklistItem));
          }
        }

        for (const document of documents) {
          await addWorkOrderDocument(workOrderId, normalizeDocument(document));
        }
      }

      await removePendingSync(item.id);
    } catch (error) {
      console.error('Error al sincronizar item', item, error);
      break;
    }
  }
};
