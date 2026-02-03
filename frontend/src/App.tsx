import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, Container, Heading, Text, VStack } from '@chakra-ui/react';

function HomePage() {
  return (
    <Container maxW="container.xl" py={10}>
      <VStack spacing={8} align="stretch">
        <Box textAlign="center">
          <Heading size="2xl" mb={4}>
            MedAssets
          </Heading>
          <Text fontSize="xl" color="gray.600">
            Sistema de Inventario y Mantenimiento de Equipos Médicos
          </Text>
        </Box>

        <Box p={6} borderWidth={1} borderRadius="lg">
          <Heading size="md" mb={4}>
            Bienvenido al Sistema MedAssets
          </Heading>
          <Text>
            Este es el sistema de gestión de inventario y mantenimiento de equipos médicos.
            El frontend está en construcción siguiendo la guía de desarrollo.
          </Text>
        </Box>

        <Box p={6} borderWidth={1} borderRadius="lg">
          <Heading size="sm" mb={2}>
            Próximas características:
          </Heading>
          <VStack align="start" spacing={2}>
            <Text>✅ Dashboard principal con resumen de activos y OTs</Text>
            <Text>✅ Gestión de activos médicos</Text>
            <Text>✅ Gestión de órdenes de trabajo</Text>
            <Text>✅ Control de inventario de repuestos</Text>
            <Text>✅ Sistema de autenticación y roles</Text>
          </VStack>
        </Box>
      </VStack>
    </Container>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

export default App;
