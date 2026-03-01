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
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiRepeat, FiSearch } from 'react-icons/fi';
import { spareParts as mockParts } from '../data/mockData';
import { RoleGate } from '../components/RoleGate';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchSpareParts,
  SparePartItem,
  createSparePart,
  addSparePartMovement,
  CreateSparePartPayload,
  CreateSparePartMovementPayload,
} from '../services/api';
import { useMemo, useState } from 'react';

export default function SpareParts() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const createModal = useDisclosure();
  const movementModal = useDisclosure();
  const [filters, setFilters] = useState({ search: '', location: '' });
  const [movementForm, setMovementForm] = useState<{
    sparePartId: string;
    payload: CreateSparePartMovementPayload;
  }>({
    sparePartId: '',
    payload: { type: 'IN', quantity: 1, reason: '', performedBy: '' },
  });
  const [spareForm, setSpareForm] = useState<CreateSparePartPayload>({
    code: '',
    name: '',
    stockQuantity: 0,
    minStockLevel: 0,
    location: '',
  });
  type MockPart = (typeof mockParts)[number];
  type PartRow = SparePartItem | MockPart;
  const isApiPart = (part: PartRow): part is SparePartItem => {
    return (part as SparePartItem).code !== undefined;
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['spare-parts'],
    queryFn: fetchSpareParts,
  });

  const createMutation = useMutation({
    mutationFn: createSparePart,
    onSuccess: () => {
      toast({ title: 'Repuesto creado', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['spare-parts'] });
      createModal.onClose();
      setSpareForm({ code: '', name: '', stockQuantity: 0, minStockLevel: 0, location: '' });
    },
    onError: () => toast({ title: 'Error al crear repuesto', status: 'error' }),
  });

  const movementMutation = useMutation({
    mutationFn: () => addSparePartMovement(movementForm.sparePartId, movementForm.payload),
    onSuccess: () => {
      toast({ title: 'Movimiento registrado', status: 'success', duration: 2500 });
      queryClient.invalidateQueries({ queryKey: ['spare-parts'] });
      movementModal.onClose();
      setMovementForm({ sparePartId: '', payload: { type: 'IN', quantity: 1, reason: '', performedBy: '' } });
    },
    onError: () => toast({ title: 'Error al registrar movimiento', status: 'error' }),
  });

  const parts: PartRow[] = data && data.length > 0 ? data : mockParts;
  const filteredParts = useMemo(() => {
    return parts.filter((part) => {
      const searchTarget = `${part.name} ${isApiPart(part) ? part.code : part.sku}`.toLowerCase();
      const matchesSearch = filters.search
        ? searchTarget.includes(filters.search.toLowerCase())
        : true;
      const matchesLocation = filters.location
        ? (part.location || '').toLowerCase().includes(filters.location.toLowerCase())
        : true;
      return matchesSearch && matchesLocation;
    });
  }, [parts, filters]);

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Repuestos</Heading>
          <Text color="gray.500">Control de inventario y movimientos.</Text>
        </Stack>
        <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
          <HStack spacing={2}>
            <Button leftIcon={<FiRepeat />} variant="outline" onClick={movementModal.onOpen}>
              Registrar movimiento
            </Button>
            <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={createModal.onOpen}>
              Agregar repuesto
            </Button>
          </HStack>
        </RoleGate>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input
            placeholder="Buscar por repuesto o SKU"
            maxW="320px"
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
          />
          <Select
            placeholder="Almacén"
            maxW="180px"
            value={filters.location}
            onChange={(event) => setFilters((prev) => ({ ...prev, location: event.target.value }))}
          >
            <option>Almacén Central</option>
            <option>Almacén Norte</option>
            <option>Almacén Sur</option>
          </Select>
          <Button leftIcon={<FiSearch />} variant="outline" onClick={() => toast({ title: 'Búsqueda aplicada', status: 'info', duration: 1500 })}>
            Buscar
          </Button>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando repuestos...</Text>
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
              <Th>SKU</Th>
              <Th>Repuesto</Th>
              <Th>Stock</Th>
              <Th>Mínimo</Th>
              <Th>Ubicación</Th>
              <Th>Estado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredParts.map((item) => {
              const stock = isApiPart(item) ? item.stockQuantity : item.stock;
              const min = isApiPart(item) ? item.minStockLevel : item.min;
              const isLow = stock < min;
              return (
                <Tr key={isApiPart(item) ? item.id : item.sku}>
                  <Td>{isApiPart(item) ? item.code : item.sku}</Td>
                  <Td>{item.name}</Td>
                  <Td>
                    <Tag colorScheme={isLow ? 'red' : 'green'}>{stock}</Tag>
                  </Td>
                  <Td>{min}</Td>
                  <Td>{item.location || 'N/D'}</Td>
                  <Td>
                    <Badge colorScheme={isLow ? 'red' : 'green'}>
                      {isLow ? 'Crítico' : 'Óptimo'}
                    </Badge>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </Box>

      <Modal isOpen={createModal.isOpen} onClose={createModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Agregar repuesto</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>SKU</FormLabel>
                <Input value={spareForm.code} onChange={(e) => setSpareForm((prev) => ({ ...prev, code: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Nombre</FormLabel>
                <Input value={spareForm.name} onChange={(e) => setSpareForm((prev) => ({ ...prev, name: e.target.value }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Stock inicial</FormLabel>
                <Input type="number" value={spareForm.stockQuantity || 0} onChange={(e) => setSpareForm((prev) => ({ ...prev, stockQuantity: Number(e.target.value) }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Stock mínimo</FormLabel>
                <Input type="number" value={spareForm.minStockLevel || 0} onChange={(e) => setSpareForm((prev) => ({ ...prev, minStockLevel: Number(e.target.value) }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Ubicación</FormLabel>
                <Input value={spareForm.location || ''} onChange={(e) => setSpareForm((prev) => ({ ...prev, location: e.target.value }))} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={createModal.onClose}>
              Cancelar
            </Button>
            <Button colorScheme="teal" onClick={() => createMutation.mutate(spareForm)} isLoading={createMutation.isLoading}>
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={movementModal.isOpen} onClose={movementModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Registrar movimiento</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl>
                <FormLabel>Repuesto</FormLabel>
                <Select value={movementForm.sparePartId} onChange={(e) => setMovementForm((prev) => ({ ...prev, sparePartId: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {data?.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Tipo</FormLabel>
                <Select value={movementForm.payload.type} onChange={(e) => setMovementForm((prev) => ({ ...prev, payload: { ...prev.payload, type: e.target.value as 'IN' | 'OUT' } }))}>
                  <option value="IN">IN</option>
                  <option value="OUT">OUT</option>
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Cantidad</FormLabel>
                <Input type="number" value={movementForm.payload.quantity} onChange={(e) => setMovementForm((prev) => ({ ...prev, payload: { ...prev.payload, quantity: Number(e.target.value) } }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Motivo</FormLabel>
                <Input value={movementForm.payload.reason} onChange={(e) => setMovementForm((prev) => ({ ...prev, payload: { ...prev.payload, reason: e.target.value } }))} />
              </FormControl>
              <FormControl>
                <FormLabel>Responsable</FormLabel>
                <Input value={movementForm.payload.performedBy} onChange={(e) => setMovementForm((prev) => ({ ...prev, payload: { ...prev.payload, performedBy: e.target.value } }))} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={movementModal.onClose}>
              Cancelar
            </Button>
            <Button colorScheme="teal" onClick={() => movementMutation.mutate()} isLoading={movementMutation.isLoading}>
              Registrar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
}
