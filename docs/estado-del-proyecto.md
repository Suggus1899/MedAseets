# Informe de estado — Slide Draft

Fecha del informe: diciembre de 2026. Este informe resume qué está terminado, qué falta y cómo se ve la aplicación en computadora y en teléfono. «Verificado» significa que se comprobó ejecutando la aplicación o sus pruebas; si algo no se pudo comprobar, se dice.

## 1. Resumen

Slide Draft permite crear mapas mentales y editarlos entre varias personas al mismo tiempo, viendo **quién edita qué, con su nombre**. El ciclo completo funciona: crear cuenta, iniciar sesión, crear y organizar mapas, compartir un enlace y colaborar en tiempo real desde computadora o teléfono.

| Indicador | Resultado |
| --- | --- |
| Pruebas automáticas de la API | 14 de 14 correctas |
| Comprobación de tipos y *lint* (API y cliente) | sin errores |
| Compilación del cliente y de la API | correcta |
| Flujo de un usuario en la interfaz (Playwright) | 15 comprobaciones correctas |
| Escenario multiusuario (2 navegadores) | 15 comprobaciones correctas, repetido sin fallos |
| Escena de 3 personas editando un mismo mapa | sin errores de JavaScript |
| Desbordamiento horizontal en teléfono (390 px) | ninguno en las cinco vistas medidas |

## 2. Módulos terminados

| Módulo | Qué incluye | Estado |
| --- | --- | --- |
| Cuentas y sesión | Registro con validación, inicio y cierre de sesión, token revocable | Terminado y verificado |
| Panel de mapas | Listado, crear, renombrar, copiar enlace, eliminar con confirmación, esqueleto de carga, estado vacío | Terminado y verificado |
| Editor de mapas | Ramas, ideas libres, texto, color, estilo (Raíz, Tarjeta, Cápsula, Nota), íconos, notas, conexiones con etiqueta, trazo y animación | Terminado y verificado |
| Herramientas del lienzo | Auto-organizar, centrar, zoom, minimapa, guardado manual, exportar JSON | Terminado y verificado |
| Colaboración en tiempo real | Sincronización sin conflictos (Yjs + Socket.IO), varias personas añadiendo y editando a la vez | Terminado y verificado con 2 y 3 navegadores |
| Presencia por nombre | Avatares, cursores con nombre, contorno y etiqueta «Nombre · editando», panel de actividad | Terminado y verificado |
| Persistencia | PostgreSQL (estado y copia legible) + Redis como caché | Terminado y verificado |
| Diseño y microinteracciones | Diálogos y avisos propios, esqueletos, elevación y pulsación de botones, foco visible, movimiento reducido | Terminado y verificado |
| Adaptación a teléfono | Cabecera compacta, barra de herramientas deslizable, minimapa oculto | Terminado y verificado en 390 × 844 |
| Páginas públicas | Inicio de sesión, registro y «Sobre nosotros» | Terminado |
| Documentación | Manual de usuario, instalación, documentación técnica e informe | Terminado |

## 3. Parcial: implementado pero sin verificación completa

| Módulo | Qué falta comprobar |
| --- | --- |
| Acceso con Google | El flujo está programado; falta ejecutarlo de punta a punta con credenciales reales de Google Cloud. |
| Docker Compose | Los archivos están revisados; no se pudo ejecutar `docker compose` en el entorno de trabajo (sin demonio de Docker). |
| Despliegue en servidor | Ambos proyectos compilan; no se probó un despliegue real. |
| Pruebas automáticas | Cubren cuentas, listado de mapas y presencia; faltan `PUT`/`DELETE` de mapas y los eventos de Socket.IO. |

## 4. Por desarrollar (siguientes pasos)

Ninguno de estos módulos está iniciado; se listan por prioridad, con el motivo.

| Prioridad | Módulo | Motivo |
| --- | --- | --- |
| Alta | **Permisos por mapa** (dueño, editor, lector) y lista de invitados | Hoy cualquier cuenta con el enlace puede editar, y el panel no muestra los mapas que te compartieron. |
| Alta | **Seguridad de acceso**: límite de intentos de inicio de sesión, recuperación de contraseña, verificación de correo | No hay límite de intentos; una cuenta de Google se vincula por correo sin verificar la cuenta previa. |
| Media | **Edición por campo, historial y «deshacer»** | Si dos personas escriben en el mismo nodo, gana la última escritura. |
| Media | **Exportar a imagen o PDF** | Hoy solo se exporta JSON. |
| Media | **Pruebas de Socket.IO y de extremo a extremo en CI** | Los guiones de Playwright se ejecutaron a mano y no forman parte del repositorio. |
| Baja | **Presencia por persona** (no por pestaña) | La misma persona en dos pestañas aparece dos veces. |

## 5. Cómo se ve: computadora

**Panel de mapas** con tarjetas, y la ventana propia para nombrar un mapa nuevo:

![Panel](img/dashboard.jpg)

**Editor con tres personas** (vista de Marta). Se ven los cursores y etiquetas de Ana y Luis, y el panel de actividad arriba a la izquierda:

![Editor con colaboradores](img/ed-marta.jpg)

## 6. Cómo se ve: teléfono (390 × 844)

<div class="phones">

![Panel en teléfono](img/tel-dashboard.jpg)

![Editor en teléfono](img/tel-presencia.jpg)

![Ventana de nuevo mapa en teléfono](img/tel-dialogo.jpg)

</div>

En teléfono el mapa se ajusta a la pantalla con un zoom bajo; para leer o editar un nodo se acerca con un pellizco. Las etiquetas de presencia crecen hasta un tope para seguir legibles sin tapar el mapa.

## 7. Riesgos y deudas conocidas

1. Modelo de acceso abierto por enlace (ver §4, prioridad alta).
2. `client/src/App.tsx` concentra más de 1 700 líneas con estilos en línea; conviene dividirlo por pantallas antes de añadir funciones grandes. No se reformateó para no ocultar cambios reales entre versiones.
3. El auto-organizado y el desempate de ramas simultáneas usan reglas sencillas (rejilla y desplazamiento de 90 px); con mapas muy grandes pueden requerir ajuste.
4. No se midió el rendimiento con mapas de cientos de nodos ni con muchas personas a la vez; solo se probó con hasta 3.
