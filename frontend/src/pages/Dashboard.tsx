import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Stack,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Tag,
  Text,
  VStack,
  Progress,
  Divider,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  AvatarGroup,
  Avatar,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { FiArrowUpRight, FiBell, FiCalendar, FiShield } from 'react-icons/fi';
import { alerts, kpiCards, performance, workOrders as mockOrders } from '../data/mockData';
import { RoleGate } from '../components/RoleGate';
import { useQuery } from '@tanstack/react-query';
import { fetchAssets, fetchWorkOrders, WorkOrderItem } from '../services/api';
import { format } from 'date-fns';

const statusColorMap: Record<string, string> = {
  Pendiente: 'yellow',
  'En progreso': 'blue',
  'En revisión': 'purple',
  Cerrada: 'green',
  PENDING: 'yellow',
  IN_PROGRESS: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'gray',
};

export default function Dashboard() {
  const { data: apiOrders, isLoading: loadingOrders, isError: errorOrders } = useQuery({
    queryKey: ['work-orders'],
    queryFn: fetchWorkOrders,
  });

  const { data: apiAssets } = useQuery({
    queryKey: ['assets'],
    queryFn: fetchAssets,
  });

  type MockOrder = (typeof mockOrders)[number];
  type OrderRow = WorkOrderItem | MockOrder;
  const isApiOrder = (order: OrderRow): order is WorkOrderItem => {
    return (order as WorkOrderItem).code !== undefined;
  };

  const orders: OrderRow[] = apiOrders && apiOrders.length > 0 ? apiOrders : mockOrders;
  const assetCount = apiAssets?.length ?? kpiCards[0].value;

  return (
    <Stack spacing={8}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Dashboard operativo</Heading>
          <Text color="gray.500">
            Resumen de activos, órdenes de trabajo y salud operacional.
          </Text>
        </Stack>
        <HStack spacing={3}>
          <Button leftIcon={<FiCalendar />} variant="outline">
            2 Feb 2026
          </Button>
          <Button colorScheme="teal" leftIcon={<FiArrowUpRight />}>
            Exportar reporte
          </Button>
        </HStack>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={5}>
        {kpiCards.map((item) => (
          <Box key={item.label} bg="white" borderWidth="1px" borderRadius="xl" p={5}>
            <Stat>
              <StatLabel color="gray.500">{item.label}</StatLabel>
              <StatNumber>
                {item.label === 'Activos registrados' ? assetCount : item.value}
              </StatNumber>
              <StatHelpText>
                <Badge
                  colorScheme={
                    item.status === 'success'
                      ? 'green'
                      : item.status === 'warning'
                        ? 'yellow'
                        : 'red'
                  }
                >
                  {item.delta}
                </Badge>
                <Text as="span" ml={2} color="gray.500">
                  vs. mes anterior
                </Text>
              </StatHelpText>
            </Stat>
          </Box>
        ))}
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={6}>
        <Box bg="white" borderWidth="1px" borderRadius="xl" p={6}>
          <HStack justify="space-between">
            <Heading size="md">Rendimiento mensual</Heading>
            <Icon as={FiShield} color="teal.500" />
          </HStack>
          <Stack spacing={4} mt={5}>
            {performance.map((item) => (
              <Box key={item.label}>
                <HStack justify="space-between" mb={2}>
                  <Text fontWeight="medium">{item.label}</Text>
                  <Text color="gray.500">{item.value}%</Text>
                </HStack>
                <Progress value={item.value} colorScheme="teal" borderRadius="full" />
              </Box>
            ))}
          </Stack>
        </Box>

        <Box bg="white" borderWidth="1px" borderRadius="xl" p={6}>
          <HStack justify="space-between">
            <Heading size="md">Alertas recientes</Heading>
            <Icon as={FiBell} color="orange.400" />
          </HStack>
          <Stack spacing={4} mt={5}>
            {alerts.map((item) => (
              <Box
                key={item.title}
                borderWidth="1px"
                borderRadius="lg"
                p={4}
                bg={item.type === 'error' ? 'red.50' : item.type === 'warning' ? 'orange.50' : 'blue.50'}
              >
                <Text fontWeight="semibold">{item.title}</Text>
                <Text fontSize="sm" color="gray.600">
                  {item.description}
                </Text>
              </Box>
            ))}
          </Stack>
        </Box>

        <Box bg="white" borderWidth="1px" borderRadius="xl" p={6}>
          <Heading size="md">Cobertura de técnicos</Heading>
          <Text color="gray.500" mt={2}>
            Técnicos en campo asignados para hoy.
          </Text>
          <VStack align="stretch" mt={5} spacing={4}>
            <HStack justify="space-between">
              <Text>Equipo UCI</Text>
              <Badge colorScheme="green">Completo</Badge>
            </HStack>
            <HStack justify="space-between">
              <Text>Equipo Imagenología</Text>
              <Badge colorScheme="yellow">Parcial</Badge>
            </HStack>
            <HStack justify="space-between">
              <Text>Equipo Hospitalización</Text>
              <Badge colorScheme="red">Déficit</Badge>
            </HStack>
            <Divider />
            <AvatarGroup size="sm" max={4}>
              <Avatar name="Luis Salazar" />
              <Avatar name="Sofía Ortiz" />
              <Avatar name="María Castillo" />
              <Avatar name="Carlos E." />
              <Avatar name="Natalia P." />
            </AvatarGroup>
            <Text fontSize="sm" color="gray.500">
              14 técnicos asignados hoy.
            </Text>
          </VStack>
        </Box>
      </SimpleGrid>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={6}>
        <Flex align="center" justify="space-between" mb={4}>
          <Stack spacing={1}>
            <Heading size="md">Órdenes de trabajo prioritarias</Heading>
            <Text fontSize="sm" color="gray.500">
              Seguimiento rápido a las OTs críticas y en progreso.
            </Text>
          </Stack>
          <RoleGate allowed={['ADMIN', 'BIOMEDICAL_MANAGER']}>
            <Button variant="outline">Crear OT</Button>
          </RoleGate>
        </Flex>
        {loadingOrders ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando órdenes...</Text>
          </HStack>
        ) : null}

        {errorOrders ? (
          <Alert status="warning" variant="subtle" mb={4}>
            <AlertIcon />
            No se pudo cargar desde la API. Mostrando datos de respaldo.
          </Alert>
        ) : null}
        <Table size="sm">
          <Thead>
            <Tr>
              <Th>ID</Th>
              <Th>Activo</Th>
              <Th>Prioridad</Th>
              <Th>Estado</Th>
              <Th>Vence</Th>
              <Th>Asignado</Th>
            </Tr>
          </Thead>
          <Tbody>
            {orders.map((order) => (
              <Tr key={isApiOrder(order) ? order.id : order.id}>
                <Td>{isApiOrder(order) ? order.code : order.id}</Td>
                <Td>{isApiOrder(order) ? order.asset?.name || '' : order.asset}</Td>
                <Td>
                  <Tag colorScheme={order.priority === 'Crítica' ? 'red' : order.priority === 'Alta' ? 'orange' : 'gray'}>
                    {order.priority}
                  </Tag>
                </Td>
                <Td>
                  <Badge colorScheme={statusColorMap[order.status] || 'gray'}>
                    {order.status}
                  </Badge>
                </Td>
                <Td>
                  {isApiOrder(order)
                    ? format(new Date(order.scheduledDate), 'dd MMM yyyy')
                    : order.due}
                </Td>
                <Td>
                  {isApiOrder(order) && order.assignedTo
                    ? `${order.assignedTo.firstName} ${order.assignedTo.lastName}`
                    : !isApiOrder(order)
                      ? order.technician
                      : ''}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
