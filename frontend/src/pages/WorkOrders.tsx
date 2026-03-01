import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Stack,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
  Tag,
  Spinner,
  Alert,
  AlertIcon,
  FormControl,
  FormLabel,
  Textarea,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { FiFilter, FiPlus } from 'react-icons/fi';
import { workOrders as mockOrders } from '../data/mockData';
import { RoleGate } from '../components/RoleGate';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchWorkOrders,
  WorkOrderItem,
  createWorkOrder,
  updateWorkOrder,
  CreateWorkOrderPayload,
  fetchAssets,
} from '../services/api';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';

const statusColorMap: Record<string, string> = {
  Pendiente: 'yellow',
  'En progreso': 'blue',
  'En revisión': 'purple',
  Cerrada: 'green',
  PENDING: 'yellow',
  IN_PROGRESS: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'gray',
};

export default function WorkOrders() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const createModal = useDisclosure();
  const detailModal = useDisclosure();
  const updateModal = useDisclosure();
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [selectedOrder, setSelectedOrder] = useState<WorkOrderItem | null>(null);
  const [form, setForm] = useState<CreateWorkOrderPayload>({
    code: '',
    type: 'PREVENTIVE',
    priority: 'MEDIUM',
    title: '',
    description: '',
    scheduledDate: '',
    assetId: '',
  });
  const [updateForm, setUpdateForm] = useState({ status: 'IN_PROGRESS', priority: 'MEDIUM', observations: '' });
  const { data, isLoading, isError } = useQuery({
    queryKey: ['work-orders'],
    queryFn: fetchWorkOrders,
  });

  const { data: assets } = useQuery({
    queryKey: ['assets'],
    queryFn: fetchAssets,
  });

  const createMutation = useMutation({
    mutationFn: createWorkOrder,
    onSuccess: () => {
      toast({ title: 'OT creada', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      createModal.onClose();
      setForm({
        code: '',
        type: 'PREVENTIVE',
        priority: 'MEDIUM',
        title: '',
        description: '',
        scheduledDate: '',
        assetId: '',
      });
    },
    onError: () => toast({ title: 'Error al crear OT', status: 'error' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateWorkOrderPayload> }) =>
      updateWorkOrder(id, payload),
    onSuccess: () => {
      toast({ title: 'OT actualizada', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      updateModal.onClose();
    },
    onError: () => toast({ title: 'Error al actualizar OT', status: 'error' }),
  });

  type MockOrder = (typeof mockOrders)[number];
  type OrderRow = WorkOrderItem | MockOrder;
  const isApiOrder = (order: OrderRow): order is WorkOrderItem => {
    return (order as WorkOrderItem).code !== undefined;
  };

  const orders: OrderRow[] =
    data && data.length > 0 ? data : mockOrders;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchTarget = `${order.id} ${'asset' in order ? order.asset : ''}`.toLowerCase();
      const matchesSearch = filters.search
        ? searchTarget.includes(filters.search.toLowerCase())
        : true;
      const matchesStatus = filters.status ? order.status === filters.status : true;
      const matchesPriority = filters.priority ? order.priority === filters.priority : true;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [orders, filters]);

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Órdenes de trabajo</Heading>
          <Text color="gray.500">Seguimiento y ejecución de OTs preventivas y correctivas.</Text>
        </Stack>
        <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
          <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={createModal.onOpen}>
            Crear OT
          </Button>
        </RoleGate>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input
            placeholder="Buscar por activo, ID o técnico"
            maxW="320px"
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
          />
          <Select
            placeholder="Estado"
            maxW="160px"
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
          >
            <option>Pendiente</option>
            <option>En progreso</option>
            <option>En revisión</option>
            <option>Cerrada</option>
          </Select>
          <Select
            placeholder="Prioridad"
            maxW="160px"
            value={filters.priority}
            onChange={(event) => setFilters((prev) => ({ ...prev, priority: event.target.value }))}
          >
            <option>Crítica</option>
            <option>Alta</option>
            <option>Media</option>
          </Select>
          <Button leftIcon={<FiFilter />} variant="outline" onClick={() => toast({ title: 'Filtros aplicados', status: 'info', duration: 1500 })}>
            Filtrar
          </Button>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando órdenes...</Text>
          </HStack>
        ) : null}

        {isError ? (
          <Alert status="warning" variant="subtle" mb={4}>
            <AlertIcon />
            No se pudo cargar desde la API. Mostrando datos de respaldo.
          </Alert>
        ) : null}

        <Table size="sm">
          <Thead>
            <Tr>
              <Th>ID</Th>
              <Th>Activo</Th>
              <Th>Prioridad</Th>
              <Th>Estado</Th>
              <Th>Vence</Th>
              <Th>Asignado</Th>
              <Th>Acciones</Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredOrders.map((order) => (
              <Tr key={isApiOrder(order) ? order.id : order.id}>
                <Td>{isApiOrder(order) ? order.code : order.id}</Td>
                <Td>{isApiOrder(order) ? order.asset?.name || '' : order.asset}</Td>
                <Td>
                  <Tag
                    colorScheme={
                      order.priority === 'Crítica' || order.priority === 'CRITICAL'
                        ? 'red'
                        : order.priority === 'Alta' || order.priority === 'HIGH'
                          ? 'orange'
                          : 'gray'
                    }
                  >
                    {order.priority}
                  </Tag>
                </Td>
                <Td>
                  <Badge colorScheme={statusColorMap[order.status] || 'gray'}>
                    {order.status}
                  </Badge>
                </Td>
                <Td>
                  {isApiOrder(order)
                    ? format(new Date(order.scheduledDate), 'dd MMM yyyy')
                    : order.due}
                </Td>
                <Td>
                  {isApiOrder(order) && order.assignedTo
                    ? `${order.assignedTo.firstName} ${order.assignedTo.lastName}`
                    : !isApiOrder(order)
                      ? order.technician
                      : ''}
                </Td>
                <Td>
                  <HStack spacing={2}>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        if (isApiOrder(order)) {
                          setSelectedOrder(order);
                          detailModal.onOpen();
                        }
                      }}
                    >
                      Ver detalle
                    </Button>
                    <RoleGate allowed={['TECHNICIAN', 'BIOMEDICAL_MANAGER', 'ADMIN']}>
                      <Button
                        size="xs"
                        colorScheme="teal"
                        variant="solid"
                        onClick={() => {
                          if (isApiOrder(order)) {
                            setSelectedOrder(order);
                            setUpdateForm({
                              status: order.status || 'IN_PROGRESS',
                              priority: order.priority || 'MEDIUM',
                              observations: '',
                            });
                            updateModal.onOpen();
                          }
                        }}
                      >
                        Actualizar
                      </Button>
                    </RoleGate>
                  </HStack>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      <Modal isOpen={createModal.isOpen} onClose={createModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Crear OT</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Código</FormLabel>
                <Input value={form.code} onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Tipo</FormLabel>
                <Select value={form.type} onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}>
                  <option value="PREVENTIVE">PREVENTIVE</option>
                  <option value="CORRECTIVE">CORRECTIVE</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Prioridad</FormLabel>
                <Select value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Activo</FormLabel>
                <Select value={form.assetId} onChange={(e) => setForm((prev) => ({ ...prev, assetId: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {assets?.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.name} ({asset.code})
                    </option>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Título</FormLabel>
                <Input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Descripción</FormLabel>
                <Textarea value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Fecha programada</FormLabel>
                <Input type="date" value={form.scheduledDate} onChange={(e) => setForm((prev) => ({ ...prev, scheduledDate: e.target.value }))} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={createModal.onClose}>
              Cancelar
            </Button>
            <Button colorScheme="teal" onClick={() => createMutation.mutate(form)} isLoading={createMutation.isLoading}>
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={detailModal.isOpen} onClose={detailModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Detalle de OT</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedOrder ? (
              <Stack spacing={3}>
                <Text><strong>Código:</strong> {selectedOrder.code}</Text>
                <Text><strong>Título:</strong> {selectedOrder.title}</Text>
                <Text><strong>Estado:</strong> {selectedOrder.status}</Text>
                <Text><strong>Prioridad:</strong> {selectedOrder.priority}</Text>
                <Text><strong>Programada:</strong> {format(new Date(selectedOrder.scheduledDate), 'dd MMM yyyy')}</Text>
              </Stack>
            ) : null}
          </ModalBody>
          <ModalFooter>
            <Button onClick={detailModal.onClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={updateModal.isOpen} onClose={updateModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Actualizar OT</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Estado</FormLabel>
                <Select value={updateForm.status} onChange={(e) => setUpdateForm((prev) => ({ ...prev, status: e.target.value }))}>
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Prioridad</FormLabel>
                <Select value={updateForm.priority} onChange={(e) => setUpdateForm((prev) => ({ ...prev, priority: e.target.value }))}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Observaciones</FormLabel>
                <Textarea value={updateForm.observations} onChange={(e) => setUpdateForm((prev) => ({ ...prev, observations: e.target.value }))} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={updateModal.onClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="teal"
              onClick={() =>
                selectedOrder
                  ? updateMutation.mutate({ id: selectedOrder.id, payload: updateForm })
                  : null
              }
              isLoading={updateMutation.isLoading}
            >
              Guardar cambios
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
}
