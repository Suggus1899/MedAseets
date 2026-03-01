import { Box, Button, Heading, Text, VStack } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Box bg="white" borderWidth="1px" borderRadius="xl" p={10} textAlign="center">
      <VStack spacing={3}>
        <Heading size="lg">Página no encontrada</Heading>
        <Text color="gray.500">
          El recurso solicitado no existe o fue movido.
        </Text>
        <Button as={Link} to="/" colorScheme="teal">
          Volver al dashboard
        </Button>
      </VStack>
    </Box>
  );
}
