# Manual de usuario — Slide Draft

Slide Draft es una aplicación web para crear **mapas mentales** y editarlos **junto con otras personas, al mismo tiempo**. Este manual te lleva paso a paso, desde crear tu cuenta hasta trabajar con tu equipo en un mismo mapa.

No necesitas instalar nada: basta un navegador moderno (Chrome, Edge, Firefox o Safari) en computadora o teléfono.

## 1. Crear tu cuenta

1. Abre la aplicación y pulsa **Registro** en la esquina superior derecha.
2. Completa el formulario:
   - **Nombre** y **Apellido**: forman el nombre que verán tus colaboradores cuando editen contigo.
   - **Nombre de usuario**: de 3 a 50 caracteres; solo letras, números, guion bajo (`_`) y punto (`.`). Debe ser único.
   - **Correo electrónico**: debe ser único.
   - **Contraseña**: mínimo 8 caracteres. Repítela en **Confirmar contraseña**.
3. Pulsa **Crear cuenta**. Si todo es correcto, entras directamente a tu panel.

![Pantalla de registro](img/registro.jpg)

Si ya tienes cuenta, pulsa **Iniciar sesión**, escribe tu correo y contraseña. También puedes usar **Continuar con Google** si quien administra la aplicación lo configuró.

> Si el formulario marca un error (por ejemplo, correo ya registrado), el mensaje aparece sobre los campos. Corrígelo y vuelve a enviar.

## 2. Tu panel de mapas («Tus lienzos»)

Al entrar ves tus mapas como tarjetas. Mientras se cargan aparecen marcadores grises animados; si aún no tienes ninguno, verás una invitación a crear el primero.

![Panel con tres mapas](img/dashboard.jpg)

### Crear un mapa
1. Pulsa **+ Nuevo Mapa**.
2. Escribe el nombre en la ventana que se abre y pulsa **Crear mapa** (o `Enter`). Con `Esc` o **Cancelar** no se crea nada.

![Ventana para nombrar un mapa nuevo](img/dialogo-nuevo.jpg)

### Abrir, renombrar, compartir y eliminar
- **Abrir**: haz clic en la tarjeta (o enfócala con el teclado y pulsa `Enter`).
- **✏️ Editar**: cambia el nombre del mapa. Un aviso confirma el cambio.
- **🔗 Link**: copia al portapapeles el enlace del mapa; el botón muestra **✓ Copiado** unos segundos. Pega ese enlace en un chat o correo para invitar a alguien.
- **🗑️**: elimina el mapa. Se pide confirmación porque **no se puede deshacer**.

![Ventana de confirmación al eliminar](img/dialogo-eliminar.jpg)

## 3. El editor de mapas

Al abrir un mapa entras al editor. Sus partes:

| Zona | Qué hace |
| --- | --- |
| **Cabecera** | `← Volver` al panel; el **título** del mapa (haz clic para renombrarlo); estado **En línea / Desconectado** y **Guardado / Guardando…**; avatares de quienes están conectados; **Compartir**. |
| **Lienzo** | Donde viven las ideas. Arrastra el fondo para desplazarte; usa la rueda o los botones **+ / −** (abajo a la izquierda) para acercar y alejar. |
| **Barra inferior** | Herramientas: **+ Rama**, **+ Idea libre**, **Auto-organizar**, **Centrar**, **Guardar** y **JSON**. |
| **Minimapa** | Vista general en la esquina inferior derecha (se oculta en teléfono). |

Todo mapa nuevo empieza con una **idea central**.

## 4. Crear y editar ideas

1. **Escribir**: haz clic dentro de un nodo y escribe. El cambio se guarda solo.
2. **Añadir una rama**: selecciona un nodo y pulsa **+ Rama**, o pulsa `Tab` mientras escribes en él. La nueva idea nace conectada al nodo elegido (si no hay ninguno seleccionado, se conecta a la idea central).
3. **Idea libre**: **+ Idea libre** crea un nodo suelto en el centro de la vista; luego puedes conectarlo.
4. **Mover**: arrastra un nodo desde su borde o su zona sin texto.
5. **Conectar a mano**: arrastra desde uno de los puntos pequeños de un nodo hasta un punto de otro nodo.
6. **Eliminar un nodo**: selecciónalo y pulsa el icono 🗑️ de su barra flotante, o la tecla `Supr`.

## 5. Personalizar un nodo

Al seleccionar un nodo aparece sobre él una barra flotante:

- **+ Rama**: añade una rama hija.
- **Círculos de color**: cambian el color del nodo.
- **Estilo**: **Raíz**, **Tarjeta**, **Cápsula** o **Nota**.
- **😀 Ícono**: elige un emoji que se muestra junto al texto.
- **📝 Nota**: abre un área para detalles extra.
- **🗑️**: elimina el nodo.

## 6. Personalizar una conexión

Haz clic sobre una línea para seleccionarla. Aparece un panel superior donde puedes:

- Escribir una **etiqueta** («Etiqueta de conexión…»).
- Elegir el trazo: **Curva**, **Ortogonal** o **Recta**.
- Activar **⚡ Animada**.
- Cambiar su color o eliminarla.

## 7. Organizar y guardar

- **Auto-organizar**: reubica todo como un mapa mental equilibrado alrededor de la idea central.
- **Centrar**: ajusta el zoom para ver todo el mapa.
- **Guardar**: fuerza el guardado inmediato. De todos modos el mapa se guarda solo unos instantes después de cada cambio (verás **Guardando…** y luego **Guardado**).
- **↓ JSON**: descarga una copia del mapa en un archivo `.json`.

## 8. Trabajar con otras personas a la vez

Esta es la función principal de Slide Draft.

### Invitar
1. En el editor pulsa **Compartir** (o **🔗 Link** en el panel). El enlace queda copiado.
2. Envíalo a tu equipo. Cada persona necesita **una cuenta** y haber iniciado sesión; si abre el enlace sin sesión, se le pedirá entrar y volverá directo al mapa.

### Qué ves cuando hay más gente
- **Avatares** en la cabecera con las iniciales de cada persona conectada (pasa el cursor para ver el nombre completo).
- **Cursores con nombre**: ves el puntero de cada persona moviéndose por el lienzo, con su nombre y su color.
- **Contorno de color** alrededor del nodo que cada persona tiene seleccionado, con una etiqueta con su nombre. Si está escribiendo en él, el contorno es punteado y la etiqueta dice **«Nombre · editando»**.
- **Panel de actividad** (arriba a la izquierda) con una línea por persona: «**Ana García** edita «Newsletter»», «**Marta Ruiz** seleccionó «Producto»» o «está viendo el mapa». Si hay más de cuatro personas se resume con «+n más».

![Vista de Marta: ve a Ana y a Luis editando](img/ed-marta.jpg)

![Vista de Luis: ve a Ana editando y a Marta con «Producto» seleccionado](img/ed-luis.jpg)

### Edición simultánea: qué esperar
- Varias personas pueden **añadir, mover y escribir a la vez** en nodos distintos; todos los cambios se combinan y nadie pierde nada.
- Si dos personas pulsan **+ Rama** al mismo tiempo sobre el mismo nodo, las dos ramas se separan solas para que no se tapen.
- Si dos personas escriben **en el mismo nodo** a la vez, prevalece el último cambio que llega al servidor. Para evitarlo, mira la etiqueta «· editando» antes de entrar a un nodo ajeno.
- Si el indicador pasa a **Desconectado**, espera a ver **En línea** de nuevo antes de cerrar la pestaña, para asegurarte de que tus últimos cambios quedaron guardados.

## 9. Usar Slide Draft en el teléfono

El editor se adapta a pantallas pequeñas: la cabecera se compacta (botones solo con icono), la barra de herramientas se desliza en horizontal y el minimapa se oculta. Los gestos son los habituales: **arrastra con un dedo** para desplazarte y **pellizca** para acercar o alejar.

<div class="phones">

![Panel en teléfono](img/tel-dashboard.jpg)

![Editor en teléfono con colaboradores](img/tel-presencia.jpg)

</div>

## 10. Cerrar sesión

En el panel pulsa **Cerrar sesión**. Se invalida tu sesión en el servidor y vuelves a la pantalla de inicio de sesión.

## 11. Problemas frecuentes

| Síntoma | Qué hacer |
| --- | --- |
| Aparece «Desconectado» | Revisa tu conexión a internet. Se reconecta solo; espera a ver **En línea**. |
| «Mapa no encontrado» | El enlace está incompleto o el mapa fue eliminado por su dueño. |
| No veo en mi panel un mapa que me compartieron | El panel lista **solo los mapas que creaste tú**. Abre el enlace que te enviaron o guárdalo en favoritos. |
| No puedo renombrar o eliminar un mapa | Solo su creador puede renombrarlo (también desde el título del editor) o eliminarlo. |
| «No se pudo copiar el enlace» | Tu navegador bloqueó el portapapeles: copia la dirección de la barra del navegador. |
| Me pide iniciar sesión otra vez | La sesión caducó o se cerró en otro dispositivo; vuelve a entrar. |
