export type User = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role?: string | null;
};

export type Asset = {
  id: string;
  code?: string;
  name: string;
  description?: string | null;
  location?: string | null;
  department?: string | null;
  status?: string | null;
};

export type WorkOrderChecklistItem = {
  id?: string;
  description: string;
  isCompleted: boolean;
  order: number;
};

export type WorkOrderDocument = {
  id?: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  description?: string | null;
  uploadedAt?: string;
};

export type WorkOrder = {
  id: string;
  code: string;
  type: string;
  status: string;
  priority: string;
  title: string;
  description: string;
  scheduledDate: string;
  startedAt?: string | null;
  completedAt?: string | null;
  observations?: string | null;
  asset?: Asset;
  assignedTo?: User;
  checklistItems?: WorkOrderChecklistItem[];
  documents?: WorkOrderDocument[];
};

export type PendingSyncItem = {
  id: string;
  type: 'COMPLETE_WORK_ORDER';
  payload: {
    workOrderId: string;
    completedAt: string;
    observations?: string;
    checklist: WorkOrderChecklistItem[];
    documents: WorkOrderDocument[];
  };
};
