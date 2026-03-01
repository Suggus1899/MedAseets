import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormLabel,
  Heading,
  Input,
  List,
  ListItem,
  Stack,
  Text,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchWorkOrderDetail } from '../services/api';
import { saveWorkOrderDetail, addPendingSync, getWorkOrderDetail } from '../services/offlineStore';
import { WorkOrderChecklistItem, WorkOrderDocument, WorkOrder } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { syncPendingItems } from '../services/sync';

const WorkOrderDetail = () => {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [checklist, setChecklist] = useState<WorkOrderChecklistItem[]>([]);
  const [documents, setDocuments] = useState<WorkOrderDocument[]>([]);
  const [newItem, setNewItem] = useState('');
  const [observations, setObservations] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        if (!id) return;
        if (isOnline) {
          const data = await fetchWorkOrderDetail(id);
          if (!active) return;
          setOrder(data);
          setChecklist(data.checklistItems || []);
          setDocuments(data.documents || []);
          setObservations(data.observations || '');
          await saveWorkOrderDetail(data);
        } else {
          const cached = await getWorkOrderDetail(id);
          if (!active) return;
          if (cached) {
            setOrder(cached);
            setChecklist(cached.checklistItems || []);
            setDocuments(cached.documents || []);
            setObservations(cached.observations || '');
          }
        }
      } catch (error) {
        if (active) {
          toast({
            title: 'No se pudo cargar la OT',
            status: 'error',
            duration: 3000,
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isOnline, toast]);

  const orderedChecklist = useMemo(
    () => [...checklist].sort((a, b) => a.order - b.order),
    [checklist],
  );

  const handleToggle = (item: WorkOrderChecklistItem) => {
    setChecklist((prev) =>
      prev.map((entry) =>
        entry === item ? { ...entry, isCompleted: !entry.isCompleted } : entry,
      ),
    );
  };

  const handleAddChecklist = () => {
    if (!newItem.trim()) return;
    const nextOrder = orderedChecklist.length + 1;
    setChecklist((prev) => [
      ...prev,
      {
        description: newItem.trim(),
        isCompleted: false,
        order: nextOrder,
      },
    ]);
    setNewItem('');
  };

  const handleAddPhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setDocuments((prev) => [
        ...prev,
        {
          fileName: file.name,
          fileType: file.type || 'image/jpeg',
          fileUrl: dataUrl,
          description: 'Evidencia de OT (captura móvil)',
        },
      ]);
    };
    reader.readAsDataURL(file);
  };

  const handleComplete = async () => {
    if (!order || !id) return;
    const payload = {
      workOrderId: id,
      completedAt: new Date().toISOString(),
      observations,
      checklist,
      documents,
    };

    await addPendingSync({
      id: crypto.randomUUID(),
      type: 'COMPLETE_WORK_ORDER',
      payload,
    });

    if (isOnline) {
      await syncPendingItems();
    }

    toast({
      title: 'OT en cola de sincronización',
      status: 'success',
      duration: 2500,
    });
    navigate('/');
  };

  if (loading) {
    return (
      <Box textAlign="center" py={8}>
        <Text>Cargando OT...</Text>
      </Box>
    );
  }

  if (!order) {
    return (
      <Box textAlign="center" py={8}>
        <Text>No hay datos disponibles para esta OT.</Text>
      </Box>
    );
  }

  return (
    <Stack spacing={4}>
      <Box>
        <Heading size="md">{order.title}</Heading>
        <Text color="gray.400">{order.code} · {order.priority}</Text>
        <Text color="gray.300">Activo: {order.asset?.name || 'N/D'}</Text>
      </Box>

      <Divider />

      <Box>
        <Heading size="sm" mb={2}>Checklist</Heading>
        <List spacing={2}>
          {orderedChecklist.map((item) => (
            <ListItem key={`${item.description}-${item.order}`}>
              <Checkbox isChecked={item.isCompleted} onChange={() => handleToggle(item)}>
                {item.description}
              </Checkbox>
            </ListItem>
          ))}
        </List>
        <Stack direction="row" mt={3}>
          <Input
            placeholder="Agregar item..."
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
          />
          <Button onClick={handleAddChecklist}>Añadir</Button>
        </Stack>
      </Box>

      <Divider />

      <Box>
        <Heading size="sm" mb={2}>Evidencias (fotos)</Heading>
        <FormControl>
          <FormLabel>Capturar foto</FormLabel>
          <Input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handleAddPhoto(e.target.files?.[0])}
          />
        </FormControl>
        <Text fontSize="sm" color="gray.400" mt={2}>
          Fotos guardadas: {documents.length}
        </Text>
      </Box>

      <Divider />

      <Box>
        <Heading size="sm" mb={2}>Observaciones</Heading>
        <Textarea
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          placeholder="Notas del trabajo realizado"
        />
      </Box>

      <Button colorScheme="green" onClick={handleComplete}>
        Completar OT y sincronizar
      </Button>
    </Stack>
  );
};

export default WorkOrderDetail;
