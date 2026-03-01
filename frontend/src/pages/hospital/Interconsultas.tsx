import {
  Badge,
  Box,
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
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  fetchInterconsultas,
  fetchInterconsultasEspecialidades,
  fetchInterconsultasPendientes,
  InterconsultaItem,
} from '../../services/api';
import { interconsultasHospital as mockInterconsultas } from '../../data/mockData';
import { useMemo, useState } from 'react';

export default function Interconsultas() {
  type MockItem = (typeof mockInterconsultas)[number];
  type Row = InterconsultaItem | MockItem;

  const [especialidad, setEspecialidad] = useState('');

  const { data: especialidades } = useQuery({
    queryKey: ['interconsultas-especialidades'],
    queryFn: fetchInterconsultasEspecialidades,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['interconsultas', especialidad],
    queryFn: () =>
      especialidad ? fetchInterconsultasPendientes(especialidad) : fetchInterconsultas(),
  });

  const items: Row[] = data && data.length > 0 ? data : mockInterconsultas;
  const especialidadesList = useMemo(() => especialidades || [], [especialidades]);

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Interconsultas</Heading>
          <Text color="gray.500">Referencias entre especialidades médicas.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por paciente" maxW="320px" />
          <Select
            placeholder="Especialidad destino"
            maxW="220px"
            value={especialidad}
            onChange={(event) => setEspecialidad(event.target.value)}
          >
            {especialidadesList.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select placeholder="Estado" maxW="180px">
            <option>PENDIENTE</option>
            <option>EN_PROCESO</option>
            <option>COMPLETADA</option>
            <option>CANCELADA</option>
          </Select>
          <Select placeholder="Prioridad" maxW="180px">
            <option>URGENTE</option>
            <option>ALTA</option>
            <option>NORMAL</option>
            <option>BAJA</option>
          </Select>
          <Badge colorScheme="purple" variant="subtle" px={3} py={1}>
            Interconsultas
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando interconsultas...</Text>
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
              <Th>Paciente</Th>
              <Th>Origen</Th>
              <Th>Destino</Th>
              <Th>Prioridad</Th>
              <Th>Estado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td>{item.id}</Td>
                <Td>{item.pacienteId}</Td>
                <Td>{item.especialidadOrigen}</Td>
                <Td>{item.especialidadDestino}</Td>
                <Td>
                  <Badge colorScheme={item.prioridad === 'URGENTE' ? 'red' : 'yellow'}>
                    {item.prioridad}
                  </Badge>
                </Td>
                <Td>
                  <Badge colorScheme={item.estado === 'PENDIENTE' ? 'yellow' : 'green'}>
                    {item.estado}
                  </Badge>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
