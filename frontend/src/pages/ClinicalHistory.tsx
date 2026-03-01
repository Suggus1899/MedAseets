import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Select,
  Stack,
  Text,
  Textarea,
  VStack,
  Divider,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createClinicalEntry,
  fetchClinicalRecords,
  fetchPacientes,
  ClinicalEntryItem,
} from '../services/api';
import { clinicalEntries, pacientesHospital as mockPatients } from '../data/mockData';
import { useState } from 'react';
import { format } from 'date-fns';

const shiftLabels: Record<ClinicalEntryItem['shift'], string> = {
  MORNING: 'Mañana',
  AFTERNOON: 'Tarde',
  NIGHT: 'Noche',
};

const entryLabels: Record<ClinicalEntryItem['entryType'], string> = {
  MEDICAL: 'Médico',
  NURSING: 'Enfermería',
  LAB: 'Laboratorio',
  ORDER: 'Órdenes',
  TREATMENT: 'Tratamientos',
  OTHER: 'Otro',
};

export default function ClinicalHistory() {
  const { patientId = '' } = useParams();
  const queryClient = useQueryClient();
  const numericPatientId = patientId ? Number(patientId) : NaN;

  const { data: apiPatients } = useQuery({
    queryKey: ['pacientes'],
    queryFn: fetchPacientes,
  });

  const patient =
    apiPatients?.find((item) => item.id === numericPatientId) ||
    mockPatients.find((item) => item.id === numericPatientId);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['clinical-records', patientId],
    queryFn: () => fetchClinicalRecords(numericPatientId),
    enabled: Number.isFinite(numericPatientId),
  });

  const fallbackRecords = clinicalEntries
    .filter((entry) => entry.patientId === numericPatientId)
    .map((entry) => ({
      id: entry.id,
      shift: entry.shift as ClinicalEntryItem['shift'],
      entryType: entry.entryType as ClinicalEntryItem['entryType'],
      notes: entry.notes,
      createdAt: entry.createdAt,
      author: entry.author ? { firstName: entry.author, lastName: '' } : null,
    })) as ClinicalEntryItem[];

  const records: ClinicalEntryItem[] = data && data.length > 0 ? data : fallbackRecords;

  const [shift, setShift] = useState<ClinicalEntryItem['shift']>('MORNING');
  const [entryType, setEntryType] = useState<ClinicalEntryItem['entryType']>('MEDICAL');
  const [notes, setNotes] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      createClinicalEntry(numericPatientId, {
        shift,
        entryType,
        notes,
      }),
    onSuccess: () => {
      setNotes('');
      queryClient.invalidateQueries({ queryKey: ['clinical-records', patientId] });
    },
  });

  return (
    <Stack spacing={6}>
      <Flex align="center" justify="space-between" flexWrap="wrap" gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">Historia clínica</Heading>
          <Text color="gray.500">
            {patient
              ? `${patient.apellidosNombres} · ${patient.nroHistoria}`
              : 'Paciente no encontrado'}
          </Text>
        </Stack>
        <Badge colorScheme={patient?.estadoRegistro === 'PERMANENTE' ? 'green' : 'yellow'}>
          {patient?.estadoRegistro || 'Sin estado'}
        </Badge>
      </Flex>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <Stack spacing={4}>
          <Heading size="md">Nuevo registro por turno</Heading>
          <HStack spacing={4} flexWrap="wrap">
            <Select value={shift} onChange={(event) => setShift(event.target.value as ClinicalEntryItem['shift'])} maxW="200px">
              <option value="MORNING">Mañana</option>
              <option value="AFTERNOON">Tarde</option>
              <option value="NIGHT">Noche</option>
            </Select>
            <Select value={entryType} onChange={(event) => setEntryType(event.target.value as ClinicalEntryItem['entryType'])} maxW="220px">
              <option value="MEDICAL">Médico</option>
              <option value="NURSING">Enfermería</option>
              <option value="LAB">Laboratorio</option>
              <option value="ORDER">Órdenes médicas</option>
              <option value="TREATMENT">Tratamientos</option>
              <option value="OTHER">Otro</option>
            </Select>
          </HStack>
          <Textarea
            placeholder="Describe la evolución, resultados y tratamientos del turno"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={4}
          />
          <Button
            colorScheme="teal"
            alignSelf="flex-start"
            onClick={() => mutation.mutate()}
            isLoading={mutation.isLoading}
            isDisabled={!notes.trim() || !Number.isFinite(numericPatientId)}
          >
            Guardar entrada
          </Button>
        </Stack>
      </Box>

      <Box bg="white" borderWidth="1px" borderRadius="xl" p={5}>
        <Heading size="md" mb={4}>
          Entradas recientes
        </Heading>

        {isLoading ? (
          <HStack spacing={3} mb={4}>
            <Spinner size="sm" />
            <Text>Cargando historial...</Text>
          </HStack>
        ) : null}

        {isError ? (
          <Alert status="warning" variant="subtle" mb={4}>
            <AlertIcon />
            No se pudo cargar desde la API. Mostrando datos de respaldo.
          </Alert>
        ) : null}

        <VStack align="stretch" spacing={4} divider={<Divider />}>
          {records.map((entry) => (
            <Box key={entry.id}>
              <HStack justify="space-between" flexWrap="wrap">
                <HStack spacing={2}>
                  <Badge colorScheme="purple">{shiftLabels[entry.shift]}</Badge>
                  <Badge colorScheme="teal" variant="outline">
                    {entryLabels[entry.entryType]}
                  </Badge>
                </HStack>
                <Text fontSize="sm" color="gray.500">
                  {format(new Date(entry.createdAt), 'dd MMM yyyy HH:mm')}
                </Text>
              </HStack>
              <Text mt={2}>{entry.notes}</Text>
              <Text fontSize="sm" color="gray.500" mt={2}>
                {entry.author
                  ? `${entry.author.firstName} ${entry.author.lastName}`.trim()
                  : 'Registro automático'}
              </Text>
            </Box>
          ))}
        </VStack>
      </Box>
    </Stack>
  );
}
