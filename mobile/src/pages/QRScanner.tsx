import { useEffect } from 'react';
import { Box, Heading, Text } from '@chakra-ui/react';
import { Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';

const QRScanner = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const scanner = new Html5Qrcode('qr-reader');

    const start = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            scanner.stop().finally(() => {
              navigate(`/assets/${encodeURIComponent(decodedText)}`);
            });
          },
        );
      } catch (error) {
        console.error('Error al iniciar el escáner', error);
      }
    };

    start();

    return () => {
      scanner.stop().catch(() => undefined);
      scanner.clear();
    };
  }, [navigate]);

  return (
    <Box>
      <Heading size="md" mb={2}>Escanear QR</Heading>
      <Text color="gray.400" mb={4}>
        Apunta la cámara al código QR del activo
      </Text>
      <Box id="qr-reader" bg="gray.800" borderRadius="lg" minH="300px" />
    </Box>
  );
};

export default QRScanner;
