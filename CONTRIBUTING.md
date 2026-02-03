# Guía de Contribución - MedAssets

¡Gracias por tu interés en contribuir a MedAssets! Esta guía te ayudará a comenzar.

## Código de Conducta

Al participar en este proyecto, te comprometes a mantener un ambiente respetuoso y colaborativo.

## ¿Cómo Puedo Contribuir?

### Reportar Bugs

Si encuentras un bug, por favor crea un Issue con:
- **Título descriptivo**
- **Pasos para reproducir** el problema
- **Comportamiento esperado** vs **comportamiento actual**
- **Screenshots** si es relevante
- **Información del entorno** (SO, versión de Node, etc.)

### Sugerir Mejoras

Para sugerencias de nuevas características:
- Verifica que no exista un Issue similar
- Describe el caso de uso y el beneficio
- Proporciona ejemplos de cómo funcionaría

### Pull Requests

1. **Fork el repositorio** y crea tu rama desde `develop`
2. **Nombra tu rama** descriptivamente:
   - `feature/nombre-funcionalidad` para nuevas características
   - `fix/descripcion-bug` para correcciones
   - `docs/descripcion` para documentación
   - `refactor/descripcion` para refactorización

3. **Desarrolla tus cambios**:
   - Sigue las convenciones de código del proyecto
   - Añade tests si corresponde
   - Actualiza la documentación

4. **Commits**:
   - Usa mensajes descriptivos
   - Sigue [Conventional Commits](https://www.conventionalcommits.org/)
   - Ejemplos:
     - `feat: add asset QR code generation`
     - `fix: resolve work order date validation`
     - `docs: update API documentation`

5. **Tests y Linting**:
   ```bash
   # Backend
   cd backend
   npm run lint
   npm run test
   
   # Frontend
   cd frontend
   npm run lint
   npm run test
   ```

6. **Push y PR**:
   - Push a tu fork
   - Crea Pull Request hacia `develop`
   - Describe los cambios claramente
   - Referencia Issues relacionados

## Estructura del Proyecto

```
MedAssets/
├── backend/       # NestJS API
├── frontend/      # React Web App
├── worker/        # Background Jobs
└── mobile/        # Mobile/PWA App
```

## Estándares de Código

### Backend (NestJS)

- Usa TypeScript estricto
- Organiza código en módulos
- Implementa DTOs para validación
- Usa decoradores de Swagger
- Escribe tests unitarios para servicios

Ejemplo:
```typescript
@ApiTags('assets')
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all assets' })
  findAll(): Promise<Asset[]> {
    return this.assetsService.findAll();
  }
}
```

### Frontend (React)

- Usa TypeScript para componentes
- Hooks de React para lógica
- Chakra UI para componentes
- React Query para data fetching
- Organiza por features

Ejemplo:
```typescript
import { Box, Heading } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';

export function AssetList() {
  const { data, isLoading } = useQuery(['assets'], fetchAssets);
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <Box>
      <Heading>Assets</Heading>
      {/* ... */}
    </Box>
  );
}
```

### Worker

- Usa TypeScript
- Organiza jobs por funcionalidad
- Maneja errores apropiadamente
- Log de eventos importantes

## Prisma Migrations

Si modificas el esquema:

```bash
cd backend

# Crear migración
npx prisma migrate dev --name descripcion_cambio

# Commit tanto el schema como la migración
git add prisma/schema.prisma prisma/migrations/
```

## Testing

### Backend Tests

```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm run test
```

## Documentación

- Actualiza README si cambias configuración
- Documenta APIs en Swagger
- Añade JSDoc a funciones complejas
- Actualiza GUÍA_DESARROLLO.md si es relevante

## CI/CD

El proyecto usa GitHub Actions. El CI ejecuta:
- Linting
- Tests
- Build
- Docker build

Asegúrate que todo pase antes de crear el PR.

## Proceso de Review

1. **Automated checks**: CI debe pasar
2. **Code review**: Al menos un revisor debe aprobar
3. **Testing**: El revisor probará los cambios
4. **Merge**: Se hace merge a `develop`
5. **Release**: Periódicamente se hace merge a `main`

## Versionado

Usamos [Semantic Versioning](https://semver.org/):
- **MAJOR**: Cambios que rompen compatibilidad
- **MINOR**: Nuevas características compatibles
- **PATCH**: Correcciones de bugs

## Preguntas

Si tienes dudas:
- Revisa la documentación existente
- Busca en Issues cerrados
- Crea un Issue con tu pregunta
- Contacta a los maintainers

## Recursos

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Documentation](https://react.dev/)
- [Chakra UI Documentation](https://chakra-ui.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

¡Gracias por contribuir a MedAssets! 🚀
