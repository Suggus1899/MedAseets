import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Input,
  Select,
  Stack,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
  Badge,
  Tag,
  Spinner,
  Alert,
  AlertIcon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  FormControl,
  FormLabel,
  Textarea,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { assets as mockAssets } from '../data/mockData';
import { RoleGate } from '../components/RoleGate';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAssets,
  AssetItem,
  createAsset,
  updateAsset,
  createWorkOrder,
  CreateAssetPayload,
} from '../services/api';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';

const statusColors: Record<string, string> = {
  Operativo: 'green',
  'En reparación': 'red',
  'En observación': 'yellow',
};

type MockAsset = (typeof mockAssets)[number];
type AssetRow = AssetItem | MockAsset;

const isApiAsset = (asset: AssetRow): asset is AssetItem => {
  return (asset as AssetItem).id !== undefined;
};

const normalizeRisk = (risk?: string | null) => {
  if (!risk) return 'N/D';
  return risk.replace('CLASS_', '');
};

const normalizeCategory = (category?: string | null) => {
  if (!category) return 'N/D';
  return category
    .replace('NON_INVASIVE', 'No invasivo')
    .replace('INVASIVE', 'Invasivo')
    .replace('ACTIVE', 'Activo')
    .replace('IVD', 'IVD');
};

export default function Assets() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const createModal = useDisclosure();
  const detailModal = useDisclosure();
  const editModal = useDisclosure();
  const scheduleModal = useDisclosure();
  const [selectedAsset, setSelectedAsset] = useState<AssetRow | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    risk: '',
    category: '',
    location: '',
  });
  const [assetForm, setAssetForm] = useState<CreateAssetPayload>({
    code: '',
    name: '',
    model: '',
    manufacturer: '',
    serialNumber: '',
    acquisitionDate: '',
    location: '',
    department: '',
    status: 'OPERATIONAL',
  });
  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    description: '',
    scheduledDate: '',
    priority: 'MEDIUM',
    type: 'PREVENTIVE',
  });
  const { data, isLoading, isError } = useQuery({
    queryKey: ['assets'],
    queryFn: fetchAssets,
  });

  const createMutation = useMutation({
    mutationFn: createAsset,
    onSuccess: () => {
      toast({ title: 'Activo registrado', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      createModal.onClose();
      setAssetForm({
        code: '',
        name: '',
        model: '',
        manufacturer: '',
        serialNumber: '',
        acquisitionDate: '',
        location: '',
        department: '',
        status: 'OPERATIONAL',
      });
    },
    onError: () => toast({ title: 'Error al registrar activo', status: 'error' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateAssetPayload> }) =>
      updateAsset(id, payload),
    onSuccess: () => {
      toast({ title: 'Activo actualizado', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      editModal.onClose();
    },
    onError: () => toast({ title: 'Error al actualizar activo', status: 'error' }),
  });

  const scheduleMutation = useMutation({
    mutationFn: (payload: { assetId: string }) =>
      createWorkOrder({
        code: `OT-${Date.now()}`,
        type: scheduleForm.type,
        priority: scheduleForm.priority,
        title: scheduleForm.title,
        description: scheduleForm.description,
        scheduledDate: scheduleForm.scheduledDate,
        assetId: payload.assetId,
      }),
    onSuccess: () => {
      toast({ title: 'OT programada', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['work-orders'] });
      scheduleModal.onClose();
      setScheduleForm({ title: '', description: '', scheduledDate: '', priority: 'MEDIUM', type: 'PREVENTIVE' });
    },
    onError: () => toast({ title: 'Error al programar OT', status: 'error' }),
  });

  const assets: AssetRow[] = data && data.length > 0 ? data : mockAssets;
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const searchTarget = `${asset.code} ${asset.name} ${asset.location}`.toLowerCase();
      const matchesSearch = filters.search
        ? searchTarget.includes(filters.search.toLowerCase())
        : true;
      const matchesStatus = filters.status ? asset.status === filters.status : true;
      const riskValue = isApiAsset(asset) ? asset.riskClass : asset.riskClass;
      const matchesRisk = filters.risk ? (riskValue || '').includes(filters.risk) : true;
      const catValue = isApiAsset(asset) ? asset.category : asset.category;
      const matchesCategory = filters.category ? (catValue || '').includes(filters.category) : true;
      const matchesLocation = filters.location
        ? asset.location.toLowerCase().includes(filters.location.toLowerCase())
        : true;
      return matchesSearch && matchesStatus && matchesRisk && matchesCategory && matchesLocation;
    });
  }, [assets, filters]);

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Activos médicos</Heading>
          <Text color="gray.500">Inventario completo y estado operativo.</Text>
        </Stack>
        <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
          <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={createModal.onOpen}>
            Registrar activo
          </Button>
        </RoleGate>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input
            placeholder="Buscar por nombre, código o ubicación"
            maxW="360px"
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
          />
          <Select
            placeholder="Estado"
            maxW="160px"
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
          >
            <option>Operativo</option>
            <option>En reparación</option>
            <option>En observación</option>
          </Select>
          <Select
            placeholder="Clase de riesgo"
            maxW="180px"
            value={filters.risk}
            onChange={(event) => setFilters((prev) => ({ ...prev, risk: event.target.value }))}
          >
            <option>I</option>
            <option>II</option>
            <option>III</option>
            <option>IV</option>
          </Select>
          <Select
            placeholder="Categoría"
            maxW="180px"
            value={filters.category}
            onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
          >
            <option>No invasivo</option>
            <option>Invasivo</option>
            <option>Activo</option>
            <option>IVD</option>
          </Select>
          <Select
            placeholder="Sede"
            maxW="160px"
            value={filters.location}
            onChange={(event) => setFilters((prev) => ({ ...prev, location: event.target.value }))}
          >
            <option>Hospital Central</option>
            <option>Clínica Norte</option>
            <option>Clínica Sur</option>
          </Select>
          <Button
            leftIcon={<FiSearch />}
            variant="outline"
            onClick={() => toast({ title: 'Filtros aplicados', status: 'info', duration: 1500 })}
          >
            Filtrar
          </Button>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3}>
            <Spinner size="sm" />
            <Text>Cargando activos...</Text>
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
              <Th>Código</Th>
              <Th>Activo</Th>
              <Th>Ubicación</Th>
              <Th>Estado</Th>
              <Th>Clase</Th>
              <Th>Categoría</Th>
              <Th>Último servicio</Th>
              <Th>Acciones</Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredAssets.map((asset) => (
              <Tr key={isApiAsset(asset) ? asset.id : asset.code}>
                <Td>{asset.code}</Td>
                <Td>{asset.name}</Td>
                <Td>{asset.location}</Td>
                <Td>
                  <Badge colorScheme={statusColors[asset.status] || 'gray'}>
                    {asset.status}
                  </Badge>
                </Td>
                <Td>
                  <Tag colorScheme="purple" variant="subtle">
                    {normalizeRisk(isApiAsset(asset) ? asset.riskClass : asset.riskClass)}
                  </Tag>
                </Td>
                <Td>{normalizeCategory(isApiAsset(asset) ? asset.category : asset.category)}</Td>
                <Td>
                  {isApiAsset(asset) && asset.lastMaintenanceDate
                    ? format(new Date(asset.lastMaintenanceDate), 'dd MMM yyyy')
                    : !isApiAsset(asset)
                      ? asset.lastService
                      : 'N/D'}
                </Td>
                <Td>
                  <HStack spacing={2}>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setSelectedAsset(asset);
                        detailModal.onOpen();
                      }}
                    >
                      Ver ficha
                    </Button>
                    <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
                      <Button
                        size="xs"
                        colorScheme="teal"
                        variant="solid"
                        onClick={() => {
                          setSelectedAsset(asset);
                          setScheduleForm({
                            title: '',
                            description: '',
                            scheduledDate: '',
                            priority: 'MEDIUM',
                            type: 'PREVENTIVE',
                          });
                          scheduleModal.onOpen();
                        }}
                      >
                        Programar OT
                      </Button>
                    </RoleGate>
                    <RoleGate allowed={['ADMIN']}>
                      <Button
                        size="xs"
                        variant="outline"
                        colorScheme="purple"
                        onClick={() => {
                          if (isApiAsset(asset)) {
                            setSelectedAsset(asset);
                            setAssetForm({
                              code: asset.code,
                              name: asset.name,
                              model: (asset as any).model || '',
                              manufacturer: (asset as any).manufacturer || '',
                              serialNumber: (asset as any).serialNumber || '',
                              acquisitionDate: '',
                              location: asset.location,
                              department: (asset as any).department || '',
                              status: asset.status,
                              riskClass: asset.riskClass || undefined,
                              category: asset.category || undefined,
                            });
                            editModal.onOpen();
                          }
                        }}
                      >
                        Editar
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
          <ModalHeader>Registrar activo</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Código</FormLabel>
                <Input value={assetForm.code} onChange={(e) => setAssetForm((prev) => ({ ...prev, code: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Nombre</FormLabel>
                <Input value={assetForm.name} onChange={(e) => setAssetForm((prev) => ({ ...prev, name: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Modelo</FormLabel>
                <Input value={assetForm.model} onChange={(e) => setAssetForm((prev) => ({ ...prev, model: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Fabricante</FormLabel>
                <Input value={assetForm.manufacturer} onChange={(e) => setAssetForm((prev) => ({ ...prev, manufacturer: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Serial</FormLabel>
                <Input value={assetForm.serialNumber} onChange={(e) => setAssetForm((prev) => ({ ...prev, serialNumber: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Fecha adquisición</FormLabel>
                <Input type="date" value={assetForm.acquisitionDate} onChange={(e) => setAssetForm((prev) => ({ ...prev, acquisitionDate: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Ubicación</FormLabel>
                <Input value={assetForm.location} onChange={(e) => setAssetForm((prev) => ({ ...prev, location: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Departamento</FormLabel>
                <Input value={assetForm.department} onChange={(e) => setAssetForm((prev) => ({ ...prev, department: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Observaciones</FormLabel>
                <Textarea value={assetForm.observations || ''} onChange={(e) => setAssetForm((prev) => ({ ...prev, observations: e.target.value }))} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={createModal.onClose}>
              Cancelar
            </Button>
            <Button colorScheme="teal" onClick={() => createMutation.mutate(assetForm)} isLoading={createMutation.isLoading}>
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={detailModal.isOpen} onClose={detailModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Ficha del activo</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedAsset ? (
              <Stack spacing={3}>
                <Text><strong>Código:</strong> {selectedAsset.code}</Text>
                <Text><strong>Nombre:</strong> {selectedAsset.name}</Text>
                <Text><strong>Ubicación:</strong> {selectedAsset.location}</Text>
                <Text><strong>Estado:</strong> {selectedAsset.status}</Text>
                <Text><strong>Clase:</strong> {normalizeRisk(isApiAsset(selectedAsset) ? selectedAsset.riskClass : selectedAsset.riskClass)}</Text>
                <Text><strong>Categoría:</strong> {normalizeCategory(isApiAsset(selectedAsset) ? selectedAsset.category : selectedAsset.category)}</Text>
              </Stack>
            ) : null}
          </ModalBody>
          <ModalFooter>
            <Button onClick={detailModal.onClose}>Cerrar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={editModal.isOpen} onClose={editModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Editar activo</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Nombre</FormLabel>
                <Input value={assetForm.name} onChange={(e) => setAssetForm((prev) => ({ ...prev, name: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Ubicación</FormLabel>
                <Input value={assetForm.location} onChange={(e) => setAssetForm((prev) => ({ ...prev, location: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Departamento</FormLabel>
                <Input value={assetForm.department} onChange={(e) => setAssetForm((prev) => ({ ...prev, department: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Estado</FormLabel>
                <Select value={assetForm.status} onChange={(e) => setAssetForm((prev) => ({ ...prev, status: e.target.value }))}>
                  <option value="OPERATIONAL">OPERATIONAL</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                  <option value="DECOMMISSIONED">DECOMMISSIONED</option>
                </Select>
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={editModal.onClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="teal"
              onClick={() =>
                selectedAsset && isApiAsset(selectedAsset)
                  ? updateMutation.mutate({ id: selectedAsset.id, payload: assetForm })
                  : null
              }
              isLoading={updateMutation.isLoading}
            >
              Guardar cambios
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={scheduleModal.isOpen} onClose={scheduleModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Programar OT</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Título</FormLabel>
                <Input value={scheduleForm.title} onChange={(e) => setScheduleForm((prev) => ({ ...prev, title: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Descripción</FormLabel>
                <Textarea value={scheduleForm.description} onChange={(e) => setScheduleForm((prev) => ({ ...prev, description: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Fecha programada</FormLabel>
                <Input type="date" value={scheduleForm.scheduledDate} onChange={(e) => setScheduleForm((prev) => ({ ...prev, scheduledDate: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Prioridad</FormLabel>
                <Select value={scheduleForm.priority} onChange={(e) => setScheduleForm((prev) => ({ ...prev, priority: e.target.value }))}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </Select>
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={scheduleModal.onClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="teal"
              onClick={() =>
                selectedAsset && isApiAsset(selectedAsset)
                  ? scheduleMutation.mutate({ assetId: selectedAsset.id })
                  : null
              }
              isLoading={scheduleMutation.isLoading}
            >
              Programar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
}
