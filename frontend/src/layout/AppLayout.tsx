import { Outlet, NavLink } from 'react-router-dom';
import {
  Avatar,
  Box,
  Flex,
  HStack,
  Icon,
  IconButton,
  Stack,
  Text,
  VStack,
  useDisclosure,
  Drawer,
  DrawerContent,
  DrawerOverlay,
  DrawerCloseButton,
  DrawerHeader,
  DrawerBody,
  Badge,
  Select,
  Spacer,
} from '@chakra-ui/react';
import {
  FiGrid,
  FiClipboard,
  FiPackage,
  FiTool,
  FiMenu,
  FiUser,
  FiBookOpen,
  FiUsers,
  FiCalendar,
  FiActivity,
  FiShield,
} from 'react-icons/fi';
import { useSession, Role } from '../context/SessionContext';

const navigation: Array<{ label: string; to: string; icon: typeof FiGrid; roles: Role[] }> = [
  { label: 'Dashboard', to: '/', icon: FiGrid, roles: ['ADMIN', 'BIOMEDICAL_MANAGER', 'TECHNICIAN', 'PROVIDER'] },
  { label: 'Activos', to: '/activos', icon: FiPackage, roles: ['ADMIN', 'BIOMEDICAL_MANAGER', 'TECHNICIAN', 'PROVIDER'] },
  { label: 'Órdenes de trabajo', to: '/ots', icon: FiClipboard, roles: ['ADMIN', 'BIOMEDICAL_MANAGER', 'TECHNICIAN'] },
  { label: 'Repuestos', to: '/repuestos', icon: FiTool, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Pacientes', to: '/pacientes', icon: FiUsers, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Pacientes (Hospital)', to: '/pacientes-hospital', icon: FiUsers, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Personal autorizado', to: '/personal-autorizado', icon: FiShield, roles: ['ADMIN'] },
  { label: 'Admisiones', to: '/admisiones', icon: FiClipboard, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Encuentros', to: '/encuentros', icon: FiActivity, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Citas', to: '/citas', icon: FiCalendar, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Interconsultas', to: '/interconsultas', icon: FiActivity, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
  { label: 'Clasificación', to: '/clasificacion', icon: FiBookOpen, roles: ['ADMIN', 'BIOMEDICAL_MANAGER', 'TECHNICIAN', 'PROVIDER'] },
  { label: 'Usuarios', to: '/usuarios', icon: FiUser, roles: ['ADMIN', 'BIOMEDICAL_MANAGER'] },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useSession();
  const currentRole = user?.role;
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
    : 'Usuario';

  return (
    <VStack align="stretch" spacing={4} h="full">
      <Box px={5} pt={6} pb={4} borderBottomWidth="1px">
        <Text fontSize="lg" fontWeight="bold">
          MedAssets
        </Text>
        <Text fontSize="sm" color="gray.500">
          Gestión biomédica
        </Text>
      </Box>

      <VStack align="stretch" spacing={1} px={3} flex={1}>
        {navigation
          .filter((item) => (currentRole ? item.roles.includes(currentRole) : false))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
            >
              {({ isActive }) => (
                <HStack
                  spacing={3}
                  px={3}
                  py={2.5}
                  borderRadius="md"
                  bg={isActive ? 'teal.50' : 'transparent'}
                  color={isActive ? 'teal.600' : 'gray.600'}
                  _hover={{ bg: 'gray.50', color: 'gray.900' }}
                >
                  <Icon as={item.icon} />
                  <Text fontWeight="medium">{item.label}</Text>
                </HStack>
              )}
            </NavLink>
          ))}
      </VStack>

      <Box px={5} pb={6} pt={4} borderTopWidth="1px">
        <HStack spacing={3}>
          <Avatar size="sm" name={displayName} />
          <Box>
            <Text fontSize="sm" fontWeight="semibold">
              {displayName}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {user?.location || 'MedAssets'}
            </Text>
          </Box>
        </HStack>
      </Box>
    </VStack>
  );
}

export default function AppLayout() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { user, logout } = useSession();
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email
    : 'Usuario';

  return (
    <Flex minH="100vh" bg="gray.50">
      <Box
        w={{ base: 0, lg: 280 }}
        display={{ base: 'none', lg: 'block' }}
        bg="white"
        borderRightWidth="1px"
      >
        <SidebarContent />
      </Box>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Menú</DrawerHeader>
          <DrawerBody px={0} pb={0}>
            <SidebarContent onNavigate={onClose} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <Flex direction="column" flex="1" minW={0}>
        <Flex
          bg="white"
          px={{ base: 4, md: 8 }}
          py={4}
          align="center"
          borderBottomWidth="1px"
        >
          <IconButton
            aria-label="Abrir menú"
            icon={<FiMenu />}
            display={{ base: 'inline-flex', lg: 'none' }}
            onClick={onOpen}
            variant="outline"
            mr={3}
          />
          <Stack spacing={0}>
            <Text fontSize="lg" fontWeight="semibold">
              Centro de control
            </Text>
            <Text fontSize="sm" color="gray.500">
              {user?.location || 'MedAssets'}
            </Text>
          </Stack>
          <Spacer />
          <HStack spacing={3}>
            <Badge colorScheme="teal" variant="subtle">
              {user?.role || 'SIN_ROL'}
            </Badge>
            <Select size="sm" value={user?.role || ''} isDisabled maxW="200px">
              <option value={user?.role || ''}>{user?.role || 'SIN_ROL'}</option>
            </Select>
            <Avatar size="sm" name={displayName} />
            <IconButton aria-label="Cerrar sesión" icon={<FiUser />} onClick={logout} />
          </HStack>
        </Flex>

        <Box px={{ base: 4, md: 8 }} py={6} flex="1" overflow="auto">
          <Outlet />
        </Box>
      </Flex>
    </Flex>
  );
}
