import {
  Badge,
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
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { fetchPacientes, PacienteHospitalItem } from '../services/api';
import { pacientesHospital as mockPatients } from '../data/mockData';
import { Link } from 'react-router-dom';
import { RoleGate } from '../components/RoleGate';

export default function Patients() {
  type MockPatient = (typeof mockPatients)[number];
  type PatientRow = PacienteHospitalItem | MockPatient;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['pacientes'],
    queryFn: fetchPacientes,
  });

  const patients: PatientRow[] = data && data.length > 0 ? data : mockPatients;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Pacientes</Heading>
          <Text color="gray.500">Historias clínicas por turno y seguimiento continuo.</Text>
        </Stack>
        <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
          <Button leftIcon={<FiPlus />} colorScheme="teal">
            Registrar paciente
          </Button>
        </RoleGate>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por nombre o HC" maxW="320px" />
          <Select placeholder="Tipo paciente" maxW="200px">
            <option>PNA</option>
            <option>AFILIADO</option>
          </Select>
          <Select placeholder="Estado" maxW="180px">
            <option>PERMANENTE</option>
            <option>PROVISIONAL</option>
          </Select>
          <Button leftIcon={<FiSearch />} variant="outline">
            Buscar
          </Button>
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
              <Th>Historia clínica</Th>
              <Th>Paciente</Th>
              <Th>Tipo</Th>
              <Th>Estado</Th>
              <Th>Acciones</Th>
            </Tr>
          </Thead>
          <Tbody>
            {patients.map((patient) => (
              <Tr key={patient.id}>
                <Td>{patient.nroHistoria}</Td>
                <Td>{patient.apellidosNombres}</Td>
                <Td>{patient.tipoPaciente}</Td>
                <Td>
                  <Badge colorScheme={patient.estadoRegistro === 'PERMANENTE' ? 'green' : 'yellow'}>
                    {patient.estadoRegistro}
                  </Badge>
                </Td>
                <Td>
                  <Button
                    as={Link}
                    to={`/pacientes/${patient.id}/historia`}
                    size="xs"
                    variant="outline"
                  >
                    Ver historia
                  </Button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
