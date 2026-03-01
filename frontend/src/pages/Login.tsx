import {
  Box,
  Button,
  Heading,
  HStack,
  Input,
  Stack,
  Text,
  VStack,
  Checkbox,
  Divider,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

export default function Login() {
  const { login, loading } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Credenciales inválidas o servidor no disponible.');
    }
  };

  return (
    <Box
      minH="100vh"
      bgGradient="linear(to-br, teal.50, white)"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={4}
      py={10}
    >
      <Box bg="white" borderWidth="1px" borderRadius="xl" p={{ base: 6, md: 10 }} w="full" maxW="lg">
        <Stack spacing={6}>
          <Stack spacing={1}>
            <Heading size="lg">Acceso a MedAssets</Heading>
            <Text color="gray.500">Inicia sesión para gestionar activos y OTs.</Text>
          </Stack>

          <Stack spacing={4} as="form" onSubmit={handleSubmit}>
            <Input
              placeholder="Correo institucional"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              placeholder="Contraseña"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <HStack justify="space-between">
              <Checkbox>Recordarme</Checkbox>
              <Text fontSize="sm" color="teal.600">
                Recuperar acceso
              </Text>
            </HStack>
            {error && <Text color="red.400">{error}</Text>}
            <Button colorScheme="teal" size="lg" type="submit" isLoading={loading}>
              Ingresar
            </Button>
          </Stack>

          <Divider />

          <VStack spacing={2}>
            <Text fontSize="sm" color="gray.500">
              Inicio de sesión seguro con autenticación corporativa.
            </Text>
            <Button variant="outline" size="sm">
              Continuar con SSO
            </Button>
          </VStack>
        </Stack>
      </Box>
    </Box>
  );
}
