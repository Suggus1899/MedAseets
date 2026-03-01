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
import { fetchAdmisiones, AdmisionItem } from '../../services/api';
import { admisiones as mockAdmisiones } from '../../data/mockData';
import { format } from 'date-fns';

export default function Admisiones() {
  type MockItem = (typeof mockAdmisiones)[number];
  type Row = AdmisionItem | MockItem;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admisiones'],
    queryFn: fetchAdmisiones,
  });

  const items: Row[] = data && data.length > 0 ? data : mockAdmisiones;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Admisiones</Heading>
          <Text color="gray.500">Registro de ingresos hospitalarios.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por paciente" maxW="320px" />
          <Select placeholder="Estado" maxW="180px">
            <option>ACTIVA</option>
            <option>ALTA</option>
            <option>TRANSFERIDO</option>
            <option>FALLECIDO</option>
          </Select>
          <Badge colorScheme="teal" variant="subtle" px={3} py={1}>
            Admisiones
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando admisiones...</Text>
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
              <Th>Tipo</Th>
              <Th>Servicio</Th>
              <Th>Fecha</Th>
              <Th>Estado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td>{item.id}</Td>
                <Td>{item.pacienteId}</Td>
                <Td>{item.tipo || 'N/D'}</Td>
                <Td>{item.servicio || 'N/D'}</Td>
                <Td>
                  {item.fechaAdmision
                    ? format(new Date(item.fechaAdmision), 'dd MMM yyyy')
                    : 'N/D'}
                </Td>
                <Td>
                  <Badge colorScheme={item.estado === 'ACTIVA' ? 'green' : 'gray'}>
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
