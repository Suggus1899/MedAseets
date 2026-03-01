import { useEffect, useState } from 'react';
import {
  Badge,
  Box,
  Heading,
  List,
  ListItem,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { fetchWorkOrders } from '../services/api';
import { saveWorkOrders, getWorkOrders } from '../services/offlineStore';
import { WorkOrder } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useAuth } from '../services/auth';

const WorkOrders = () => {
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<WorkOrder[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        if (isOnline) {
          const data = await fetchWorkOrders(user?.id);
          if (active) {
            setOrders(data);
            await saveWorkOrders(data);
          }
        } else {
          const data = await getWorkOrders();
          if (active) setOrders(data);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [isOnline, user?.id]);

  if (loading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner />
      </Box>
    );
  }

  return (
    <Stack spacing={4}>
      <Box>
        <Heading size="md">Órdenes de trabajo</Heading>
        <Text color="gray.400">Asignadas a tu cuenta</Text>
      </Box>
      <List spacing={3}>
        {orders.map((order) => (
          <ListItem key={order.id} bg="gray.800" p={4} borderRadius="lg">
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Heading size="sm">{order.title}</Heading>
                <Badge colorScheme={order.status === 'COMPLETED' ? 'green' : 'orange'}>
                  {order.status}
                </Badge>
              </Box>
              <Text fontSize="sm" color="gray.300">
                {order.code} · {order.priority}
              </Text>
              <Text fontSize="sm" color="gray.400">
                {order.asset?.name || 'Activo no disponible'}
              </Text>
              <Text fontSize="sm">
                <Link to={`/work-orders/${order.id}`}>Ver detalle</Link>
              </Text>
            </Stack>
          </ListItem>
        ))}
        {orders.length === 0 && (
          <Box textAlign="center" py={8} color="gray.400">
            No hay órdenes asignadas.
          </Box>
        )}
      </List>
    </Stack>
  );
};

export default WorkOrders;
