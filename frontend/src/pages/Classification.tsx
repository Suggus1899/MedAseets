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
import { deviceCatalog as mockCatalog } from '../data/mockData';
import { useQuery } from '@tanstack/react-query';
import { fetchDeviceCatalog, DeviceCatalogItem } from '../services/api';

const riskColor: Record<string, string> = {
  I: 'green',
  II: 'yellow',
  III: 'orange',
  IV: 'red',
};

type MockCatalogItem = (typeof mockCatalog)[number];
type CatalogRow = DeviceCatalogItem | MockCatalogItem;

const isApiCatalog = (item: CatalogRow): item is DeviceCatalogItem => {
  return (item as DeviceCatalogItem).id !== undefined;
};

export default function Classification() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['device-catalog'],
    queryFn: fetchDeviceCatalog,
  });

  const catalog: CatalogRow[] = data && data.length > 0 ? data : mockCatalog;

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Clasificación de dispositivos</Heading>
          <Text color="gray.500">
            Referencia operativa de clases de riesgo y categorías de dispositivos médicos.
          </Text>
        </Stack>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <HStack spacing={4} flexWrap="wrap">
          <Input placeholder="Buscar dispositivo" maxW="320px" />
          <Select placeholder="Clase de riesgo" maxW="180px">
            <option>I</option>
            <option>II</option>
            <option>III</option>
            <option>IV</option>
          </Select>
          <Select placeholder="Categoría" maxW="180px">
            <option>No invasivo</option>
            <option>Invasivo</option>
            <option>Activo</option>
            <option>IVD</option>
          </Select>
          <Badge colorScheme="teal" variant="subtle" px={3} py={1}>
            Fuente: Guía ISP (Chile)
          </Badge>
        </HStack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando catálogo...</Text>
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
              <Th>Dispositivo</Th>
              <Th>Categoría</Th>
              <Th>Clase de riesgo</Th>
            </Tr>
          </Thead>
          <Tbody>
            {catalog.map((item) => {
              const risk = isApiCatalog(item)
                ? item.riskClass.replace('CLASS_', '')
                : item.riskClass;
              const category = isApiCatalog(item)
                ? item.category
                    .replace('NON_INVASIVE', 'No invasivo')
                    .replace('INVASIVE', 'Invasivo')
                    .replace('ACTIVE', 'Activo')
                    .replace('IVD', 'IVD')
                : item.category;
              return (
                <Tr key={item.name}>
                  <Td>{item.name}</Td>
                  <Td>{category}</Td>
                  <Td>
                    <Badge colorScheme={riskColor[risk] || 'gray'}>{risk}</Badge>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </Box>
    </Stack>
  );
}
