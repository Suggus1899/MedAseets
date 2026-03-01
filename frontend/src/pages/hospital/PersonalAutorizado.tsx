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
import { fetchPersonalAutorizado, PersonalAutorizadoItem } from '../../services/api';
import { personalAutorizado as mockPersonal } from '../../data/mockData';

export default function PersonalAutorizado() {
  type MockItem = (typeof mockPersonal)[number];
  type Row = PersonalAutorizadoItem | MockItem;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['personal-autorizado'],
    queryFn: fetchPersonalAutorizado,
  });

  const items: Row[] = data && data.length > 0 ? data : mockPersonal;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Personal autorizado</Heading>
          <Text color="gray.500">Whitelist oficial para creación de cuentas.</Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por CI, nombre o email" maxW="320px" />
          <Select placeholder="Rol" maxW="160px">
            <option>MEDICO</option>
            <option>ADMIN</option>
            <option>SUPER_ADMIN</option>
          </Select>
          <Select placeholder="Estado" maxW="160px">
            <option>ACTIVO</option>
            <option>INACTIVO</option>
            <option>SUSPENDIDO</option>
            <option>BAJA</option>
          </Select>
          <Badge colorScheme="teal" variant="subtle" px={3} py={1}>
            Control hospitalario
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando personal...</Text>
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
              <Th>CI</Th>
              <Th>Nombre</Th>
              <Th>Rol</Th>
              <Th>Departamento</Th>
              <Th>Estado</Th>
              <Th>Registrado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {items.map((item) => (
              <Tr key={item.ci}>
                <Td>{item.ci}</Td>
                <Td>{item.nombreCompleto}</Td>
                <Td>{item.rolAutorizado}</Td>
                <Td>{item.departamento || 'N/D'}</Td>
                <Td>
                  <Badge colorScheme={item.estado === 'ACTIVO' ? 'green' : 'gray'}>
                    {item.estado}
                  </Badge>
                </Td>
                <Td>
                  <Badge colorScheme={item.registrado ? 'teal' : 'yellow'}>
                    {item.registrado ? 'Sí' : 'No'}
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
