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
import { fetchCitasEspecialidades, fetchCitasProximas, CitaItem } from '../../services/api';
import { citasHospital as mockCitas } from '../../data/mockData';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';

export default function Citas() {
  type MockItem = (typeof mockCitas)[number];
  type Row = CitaItem | MockItem;

  const [dias, setDias] = useState(30);
  const [especialidad, setEspecialidad] = useState('');

  const { data: especialidades } = useQuery({
    queryKey: ['citas-especialidades'],
    queryFn: fetchCitasEspecialidades,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['citas-proximas', dias, especialidad],
    queryFn: () => fetchCitasProximas(dias, especialidad || undefined),
  });

  const items: Row[] = data && data.length > 0 ? data : mockCitas;
  const especialidadesList = useMemo(() => especialidades || [], [especialidades]);

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Citas médicas</Heading>
          <Text color="gray.500">Programación y seguimiento de consultas.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por paciente" maxW="320px" />
          <Input
            type="number"
            value={dias}
            onChange={(event) => setDias(Number(event.target.value) || 30)}
            maxW="140px"
            placeholder="Días"
          />
          <Select
            placeholder="Especialidad"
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
            <option>PROGRAMADA</option>
            <option>REALIZADA</option>
            <option>CANCELADA</option>
            <option>NO_ASISTIO</option>
          </Select>
          <Badge colorScheme="teal" variant="subtle" px={3} py={1}>
            Citas
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando citas...</Text>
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
              <Th>Especialidad</Th>
              <Th>Fecha</Th>
              <Th>Hora</Th>
              <Th>Médico</Th>
              <Th>Estado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td>{item.id}</Td>
                <Td>
                  {'paciente' in item && item.paciente
                    ? item.paciente.apellidosNombres
                    : item.pacienteId}
                </Td>
                <Td>{item.especialidad}</Td>
                <Td>
                  {item.fechaCita ? format(new Date(item.fechaCita), 'dd MMM yyyy') : 'N/D'}
                </Td>
                <Td>{'horaCita' in item && item.horaCita ? item.horaCita : 'N/D'}</Td>
                <Td>{'medico' in item && item.medico ? item.medico.nombre : 'N/D'}</Td>
                <Td>
                  <Badge colorScheme={item.estado === 'PROGRAMADA' ? 'yellow' : 'green'}>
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
