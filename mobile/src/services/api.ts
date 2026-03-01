import axios from 'axios';
import { Asset, WorkOrder, WorkOrderChecklistItem, WorkOrderDocument } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medassets.token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    role?: string | null;
  };
};

export const loginRequest = async (email: string, password: string) => {
  const response = await api.post<LoginResponse>('/auth/login', { email, password });
  return response.data;
};

export const fetchWorkOrders = async (assignedToId?: string) => {
  const response = await api.get<WorkOrder[]>('/work-orders', {
    params: { assignedToId },
  });
  return response.data;
};

export const fetchWorkOrderDetail = async (id: string) => {
  const response = await api.get<WorkOrder>(`/work-orders/${id}`);
  return response.data;
};

export const updateWorkOrder = async (id: string, payload: Partial<WorkOrder>) => {
  const response = await api.patch<WorkOrder>(`/work-orders/${id}`, payload);
  return response.data;
};

export const fetchAsset = async (id: string) => {
  const response = await api.get<Asset>(`/assets/${id}`);
  return response.data;
};

export const listChecklist = async (workOrderId: string) => {
  const response = await api.get<WorkOrderChecklistItem[]>(`/work-orders/${workOrderId}/checklist`);
  return response.data;
};

export const addChecklistItem = async (workOrderId: string, item: Partial<WorkOrderChecklistItem>) => {
  const response = await api.post<WorkOrderChecklistItem>(`/work-orders/${workOrderId}/checklist`, item);
  return response.data;
};

export const updateChecklistItem = async (
  workOrderId: string,
  itemId: string,
  item: Partial<WorkOrderChecklistItem>,
) => {
  const response = await api.patch<WorkOrderChecklistItem>(
    `/work-orders/${workOrderId}/checklist/${itemId}`,
    item,
  );
  return response.data;
};

export const addWorkOrderDocument = async (workOrderId: string, document: WorkOrderDocument) => {
  const response = await api.post<WorkOrderDocument>(`/work-orders/${workOrderId}/documents`, document);
  return response.data;
};
