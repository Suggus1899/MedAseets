import { Box, Flex, Heading, Spacer, Text, Button, Badge } from '@chakra-ui/react';
import { ReactNode, useEffect, useState } from 'react';
import { OfflineBanner } from './OfflineBanner';
import { BottomNav } from './BottomNav';
import { useAuth } from '../services/auth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getPendingCount } from '../services/offlineStore';
import { syncPendingItems } from '../services/sync';

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const isOnline = useOnlineStatus();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const count = await getPendingCount();
      if (active) setPending(count);
    };
    load();
    const interval = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isOnline) {
      syncPendingItems().catch(() => undefined);
    }
  }, [isOnline]);

  return (
    <Box minH="100vh" pb="70px">
      <Flex px={4} py={3} align="center" bg="gray.800" borderBottom="1px solid" borderColor="gray.700">
        <Heading size="md">MedAssets</Heading>
        <Spacer />
        <Text fontSize="sm" color="gray.300" mr={3}>
          {user?.email}
        </Text>
        {pending > 0 && (
          <Badge colorScheme="orange" mr={3}>
            {pending} pendientes
          </Badge>
        )}
        <Button size="sm" onClick={logout} colorScheme="red" variant="outline">
          Salir
        </Button>
      </Flex>
      {!isOnline && <OfflineBanner />}
      <Box px={4} py={4}>{children}</Box>
      <BottomNav />
    </Box>
  );
};
