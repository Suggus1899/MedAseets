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
import { fetchPacientesHospital, PacienteHospitalItem } from '../../services/api';
import { pacientesHospital as mockPacientes } from '../../data/mockData';

export default function PacientesHospital() {
  type MockItem = (typeof mockPacientes)[number];
  type Row = PacienteHospitalItem | MockItem;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['pacientes-hospital'],
    queryFn: fetchPacientesHospital,
  });

  const items: Row[] = data && data.length > 0 ? data : mockPacientes;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Pacientes (Hospital)</Heading>
          <Text color="gray.500">Registro maestro con historia clínica institucional.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por historia, CI o nombre" maxW="320px" />
          <Select placeholder="Tipo" maxW="180px">
            <option>MILITAR</option>
            <option>AFILIADO</option>
            <option>PNA</option>
          </Select>
          <Select placeholder="Estado" maxW="180px">
            <option>PERMANENTE</option>
            <option>TEMPORAL</option>
            <option>NN</option>
          </Select>
          <Badge colorScheme="purple" variant="subtle" px={3} py={1}>
            Maestro de pacientes
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando pacientes...</Text>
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
              <Th>Historia</Th>
              <Th>Paciente</Th>
              <Th>CI</Th>
              <Th>Sexo</Th>
              <Th>Tipo</Th>
              <Th>Estado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.id}>
                <Td>{item.nroHistoria}</Td>
                <Td>{item.apellidosNombres}</Td>
                <Td>{item.ci}</Td>
                <Td>{item.sexo || 'N/D'}</Td>
                <Td>{item.tipoPaciente}</Td>
                <Td>
                  <Badge colorScheme={item.estadoRegistro === 'PERMANENTE' ? 'green' : 'yellow'}>
                    {item.estadoRegistro}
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
