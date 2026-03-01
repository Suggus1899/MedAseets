import { useEffect, useState } from 'react';
import { Box, Button, Heading, List, ListItem, Stack, Text } from '@chakra-ui/react';
import { listPendingSync } from '../services/offlineStore';
import { PendingSyncItem } from '../types';
import { syncPendingItems } from '../services/sync';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const OfflineQueue = () => {
  const isOnline = useOnlineStatus();
  const [pending, setPending] = useState<PendingSyncItem[]>([]);
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    const data = await listPendingSync();
    setPending(data);
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    await syncPendingItems();
    await load();
    setSyncing(false);
  };

  return (
    <Stack spacing={4}>
      <Heading size="md">Pendientes de sincronización</Heading>
      <Text color="gray.400">
        {isOnline ? 'Conectado' : 'Sin conexión'} · {pending.length} items
      </Text>
      <Button
        colorScheme="blue"
        onClick={handleSync}
        isDisabled={!isOnline || pending.length === 0}
        isLoading={syncing}
      >
        Sincronizar ahora
      </Button>
      <List spacing={3}>
        {pending.map((item) => (
          <ListItem key={item.id} bg="gray.800" p={3} borderRadius="lg">
            <Text fontSize="sm">{item.type} · OT {item.payload.workOrderId}</Text>
            <Text fontSize="xs" color="gray.400">
              {item.payload.completedAt}
            </Text>
          </ListItem>
        ))}
      </List>
      {pending.length === 0 && (
        <Box textAlign="center" color="gray.400">
          No hay cambios pendientes.
        </Box>
      )}
    </Stack>
  );
};

export default OfflineQueue;
