import { Flex, Button } from '@chakra-ui/react';
import { NavLink } from 'react-router-dom';

export const BottomNav = () => (
  <Flex
    position="fixed"
    bottom={0}
    left={0}
    right={0}
    bg="gray.800"
    borderTop="1px solid"
    borderColor="gray.700"
    justify="space-around"
    py={2}
    zIndex={10}
  >
    <Button as={NavLink} to="/" variant="ghost" colorScheme="blue">
      OTs
    </Button>
    <Button as={NavLink} to="/scan" variant="ghost" colorScheme="blue">
      Escanear
    </Button>
    <Button as={NavLink} to="/offline" variant="ghost" colorScheme="blue">
      Pendientes
    </Button>
  </Flex>
);
