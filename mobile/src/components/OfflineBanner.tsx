import { Box, Text } from '@chakra-ui/react';

export const OfflineBanner = () => (
  <Box bg="orange.400" color="gray.900" px={4} py={2} textAlign="center">
    <Text fontSize="sm" fontWeight="bold">
      Modo offline activo
    </Text>
  </Box>
);
