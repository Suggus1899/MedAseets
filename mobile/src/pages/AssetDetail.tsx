import { useEffect, useState } from 'react';
import { Box, Heading, Stack, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { fetchAsset } from '../services/api';
import { getAsset, saveAsset } from '../services/offlineStore';
import { Asset } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const AssetDetail = () => {
  const { id } = useParams();
  const isOnline = useOnlineStatus();
  const [asset, setAsset] = useState<Asset | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!id) return;
      if (isOnline) {
        try {
          const data = await fetchAsset(id);
          if (!active) return;
          setAsset(data);
          await saveAsset(data);
        } catch (error) {
          console.error(error);
        }
      } else {
        const cached = await getAsset(id);
        if (active) setAsset(cached || null);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isOnline]);

  if (!asset) {
    return (
      <Box textAlign="center" py={8}>
        <Text>No se encontró el activo.</Text>
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Heading size="md">{asset.name}</Heading>
      <Text color="gray.400">Código: {asset.code || asset.id}</Text>
      <Text>{asset.description || 'Sin descripción.'}</Text>
      <Text>Ubicación: {asset.location || 'N/D'}</Text>
      <Text>Departamento: {asset.department || 'N/D'}</Text>
      <Text>Estado: {asset.status || 'N/D'}</Text>
    </Stack>
  );
};

export default AssetDetail;
