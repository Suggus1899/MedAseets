import {
  Avatar,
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
import { RoleGate } from '../components/RoleGate';
import { useQuery } from '@tanstack/react-query';
import { fetchUsers, UserItem } from '../services/api';

const mockUsers = [
  {
    name: 'Dra. Camila Méndez',
    email: 'camila.mendez@medassets.local',
    role: 'Supervisor',
    status: 'Activo',
  },
  {
    name: 'Luis Salazar',
    email: 'luis.salazar@medassets.local',
    role: 'Técnico',
    status: 'Activo',
  },
  {
    name: 'Sofía Ortiz',
    email: 'sofia.ortiz@medassets.local',
    role: 'Técnico',
    status: 'Activo',
  },
  {
    name: 'Ana Paredes',
    email: 'ana.paredes@medassets.local',
    role: 'Administrador',
    status: 'Activo',
  },
];

export default function Users() {
  type MockUser = (typeof mockUsers)[number];
  type UserRow = UserItem | MockUser;
  const isApiUser = (user: UserRow): user is UserItem => {
    return (user as UserItem).id !== undefined;
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  });

  const users: UserRow[] = data && data.length > 0 ? data : mockUsers;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Usuarios y roles</Heading>
          <Text color="gray.500">Control de acceso y permisos.</Text>
        </Stack>
        <RoleGate allowed={['ADMIN']}>
          <Button leftIcon={<FiPlus />} colorScheme="teal">
            Invitar usuario
          </Button>
        </RoleGate>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar por nombre o correo" maxW="320px" />
          <Select placeholder="Rol" maxW="160px">
            <option>Administrador</option>
            <option>Supervisor</option>
            <option>Técnico</option>
            <option>Solo lectura</option>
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
            <Text>Cargando usuarios...</Text>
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
              <Th>Usuario</Th>
              <Th>Rol</Th>
              <Th>Estado</Th>
              <Th>Acciones</Th>
            </Tr>
          </Thead>
          <Tbody>
            {users.map((user) => (
              <Tr key={user.email}>
                <Td>
                  <HStack spacing={3}>
                    <Avatar
                      name={isApiUser(user) ? `${user.firstName} ${user.lastName}` : user.name}
                      size="sm"
                    />
                    <Box>
                      <Text fontWeight="medium">
                        {isApiUser(user) ? `${user.firstName} ${user.lastName}` : user.name}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        {user.email}
                      </Text>
                    </Box>
                  </HStack>
                </Td>
                <Td>{user.role}</Td>
                <Td>
                  <Badge
                    colorScheme={
                      (isApiUser(user) ? user.isActive : user.status === 'Activo') ? 'green' : 'red'
                    }
                  >
                    {isApiUser(user) ? (user.isActive ? 'Activo' : 'Inactivo') : user.status}
                  </Badge>
                </Td>
                <Td>
                  <RoleGate allowed={['ADMIN']}>
                    <Button size="xs" variant="outline">
                      Gestionar
                    </Button>
                  </RoleGate>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
