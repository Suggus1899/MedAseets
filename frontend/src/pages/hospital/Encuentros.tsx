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
import { fetchEncuentros, EncuentroItem } from '../../services/api';
import { encuentrosHospital as mockEncuentros } from '../../data/mockData';
import { format } from 'date-fns';

export default function Encuentros() {
  type MockItem = (typeof mockEncuentros)[number];
  type Row = EncuentroItem | MockItem;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['encuentros'],
    queryFn: fetchEncuentros,
  });

  const items: Row[] = data && data.length > 0 ? data : mockEncuentros;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Encuentros clínicos</Heading>
          <Text color="gray.500">Atenciones por consulta, emergencia u hospitalización.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por paciente" maxW="320px" />
          <Select placeholder="Tipo" maxW="180px">
            <option>EMERGENCIA</option>
            <option>HOSPITALIZACION</option>
            <option>CONSULTA</option>
            <option>OTRO</option>
          </Select>
          <Badge colorScheme="purple" variant="subtle" px={3} py={1}>
            Encuentros
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando encuentros...</Text>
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
              <Th>Fecha</Th>
              <Th>Motivo</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td>{item.id}</Td>
                <Td>{item.pacienteId}</Td>
                <Td>{item.tipo}</Td>
                <Td>{item.fecha ? format(new Date(item.fecha), 'dd MMM yyyy') : 'N/D'}</Td>
                <Td>{item.motivoConsulta || 'N/D'}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
