# Hoja de vida 2D

Hoja de vida 2D es el portafolio del ingeniero Daniel Pizarro, presentada como un videojuego de plataformas en 2D. El usuario recorre un escenario horizontal, maneja al personaje y accede a su perfil profesional desde objetos interactivos distribuidos por el mapa.

**Versión actual:** `0.3.0`

![Hub central de Hoja de vida 2D](img/hub.png)

## Características implementadas

- Escenario 2D tipo videojuego construido con HTML, CSS y JavaScript.
- Renderizado mediante HTML Canvas sin dependencias externas de JavaScript.
- Mundo lateral de `3282 x 800` píxeles con cámara dinámica.
- Personaje animado con sprites independientes para estar quieto, caminar y saltar.
- Movimiento horizontal, salto, gravedad y cambio de dirección.
- Colisiones con el suelo, plataformas, escaleras y pisos de los edificios.
- Fondo de cielo, nubes y montañas con efecto parallax y movimiento automático.
- Ajuste automático del canvas y del nivel de zoom al cambiar el tamaño de la ventana.
- Presentación inicial con pantalla de carga y animación del letrero.
- Zonas interactivas con detección por colisión y aviso contextual.
- Paneles informativos con animación de entrada y cierre por botón, Espacio o Esc.
- Secciones para perfil, lenguajes, competencias, experiencia, formación, certificados y contacto.
- Controles táctiles visibles en dispositivos con pantalla táctil.
- Indicador de controles que desaparece al usar el juego o después de unos segundos.
- Música de fondo, efectos de salto e interacción y botón para silenciar audio.
- Pausa automática de la música al cambiar a otra pestaña del navegador.
- Control de 60 ticks por segundo para mantener una velocidad de juego similar en monitores con distintas frecuencias de actualización.
- Diseño adaptable para móviles, tablets y escritorio.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript moderno con módulos
- Canvas 2D
- Web Audio / HTML Audio
- Web3Forms para el envío del formulario de contacto

No requiere compilación ni instaladores. Los recursos se cargan directamente desde carpetas locales.

## Ejecución local

1. Clona o descarga el proyecto.
2. Desde la raíz del proyecto, inicia un servidor local. Por ejemplo:

```bash
python -m http.server 5500
```

3. Abre `http://localhost:5500/` en el navegador.

También puede utilizarse la extensión Live Server de VS Code.

## Controles

| Acción | Teclado | Pantalla táctil |
| --- | --- | --- |
| Mover a la izquierda | `Flecha izquierda` | Botón `◀` |
| Mover a la derecha | `Flecha derecha` | Botón `▶` |
| Saltar | `Flecha arriba` | Botón `▲` |
| Interactuar | `Espacio` | Botón `Usar` |
| Cerrar panel | `Espacio` o `Esc` | Botón `✕` |
| Activar o silenciar música | `M` | Botón `🔊 / 🔇` |

Con el formulario de contacto abierto, `Espacio` escribe dentro del campo activo y `Esc` sigue funcionando para cerrar el panel.

## Zonas interactivas

El recorrido contiene hitboxes invisibles asociadas a objetos del escenario. Al acercarse a una zona se muestra el texto **“Presiona Espacio”** en escritorio o **“Toca Usar”** en dispositivos táctiles.

| Zona | Objeto | Contenido |
| --- | --- | --- |
| Cartel | Perfil profesional | Presentación, áreas de especialización y tecnologías principales |
| Mesa | Lenguajes | Barras de nivel de C++, Java, Python, HTML, CSS y JavaScript |
| Mesa 1 | Competencias | Gestión del tiempo, Excel, bases de datos, informes, Power BI y DevOps |
| Señal | Experiencia | Proyecto RSAprende con enlace a la plataforma |
| Cuadro izquierdo | Formación académica | Diploma de Ingeniería de Sistemas |
| Cuadro central | Certificados técnicos | SQL, ingeniería de prompts, desarrollo web y análisis de datos |
| Cuadro derecho | Otras habilidades | Certificados de Excel y Power BI |
| Letrero de correo | Contacto | Formulario que envía mensajes mediante Web3Forms |

Las zonas se detectan mediante colisiones AABB entre el rectángulo del personaje y el rectángulo invisible de cada objeto.

## Contenido del perfil

### Perfil profesional

Presenta a Daniel Pizarro como Ingeniero de Sistemas recién graduado de la Universidad Santiago de Cali. Resume su interés en desarrollo de software y desarrollo web, junto con habilidades en:

- C++, Java y Python
- HTML, CSS y JavaScript
- Excel, Power BI, MySQL y Python para análisis de datos

### Lenguajes y competencias

Los paneles muestran una representación visual del nivel aproximado de los lenguajes y competencias profesionales. En dispositivos móviles, el contenido se ajusta mediante reglas CSS específicas para pantallas pequeñas.

### Experiencia

Incluye el proyecto **RSAprende**, una plataforma web para explicar la generación de claves, cifrado y descifrado del algoritmo RSA. El proyecto cuenta con imagen de presentación y enlace externo.

### Formación y certificados

La sección académica muestra:

- Diploma de grado en Ingeniería de Sistemas.
- Certificado Aprende SQL.
- Certificado de Ingeniería de Prompt.
- Certificado de Fundamentos de desarrollo web.
- Certificado de análisis de datos.
- Certificado de Excel.
- Certificado de Power BI.

### Contacto

El formulario recopila correo, asunto y mensaje. Incluye validaciones HTML, límites de longitud, estado de envío y una trampa anti-bots. Los mensajes se envían a Web3Forms y, si falla el envío, la interfaz ofrece la dirección de correo alternativa `danielpizarob@gmail.com`.

## Audio

Se utilizan los siguientes recursos:

- `audio/Cavernous_Desert02.mp3`: música de fondo en bucle.
- `audio/phaseJump1.ogg`: efecto de salto.
- `audio/card-place-3.ogg`: efecto al abrir, cerrar o enviar desde un panel.

La reproducción comienza después de la primera interacción del usuario porque los navegadores suelen bloquear el audio automático. La música puede silenciarse con el botón visible o con la tecla `M`.

## Fondos y recursos gráficos

### Estructura de imágenes

- `img/hub.png`: mapa principal y edificios del mundo.
- `img/letrero.png`: pantalla de carga y presentación inicial animada.
- `img/Caminata_del_personaje.png`: spritesheet de caminata.
- `img/Animacion_del_avatar.png`: spritesheet de reposo.
- `img/Salto_del_personaje.png`: spritesheet de salto.
- `img/fondo/background_orange.png`: capa parallax de nubes.
- `img/fondo/montanas.png`: capa parallax de montañas.
- Diplomas y certificados: `DiplomaGrado.png`, `AprendeSQL.png`, `PromptEngineering.png`, `WebDevelopmentFundamentals.png`, `DataAnalysis.png`, `Excel.png` y `Power_BI.png`.
- Proyecto: `RSAprende.png`.

Cada imagen creada mediante `createImage()` se registra en una lista de promesas. El juego comienza únicamente después de que todas las imágenes hayan terminado de cargar o hayan producido un error.

## Comportamiento técnico

### Mundo y vista

- Tamaño fijo del mundo: `3282 x 800`.
- La franja superior del mundo definida por `VIEW_TOP = 150` no ocupa espacio vertical adicional.
- El zoom se calcula con la altura real de la ventana.
- El ancho visible del mundo se ajusta automáticamente según el tamaño y la resolución del dispositivo.
- El personaje se representa con una caja visible de `50 x 80` píxeles.

### Personaje

La clase `Player` administra:

- Posición y velocidad.
- Dirección izquierda o derecha.
- Velocidad horizontal y fuerza de salto.
- Estado sobre el suelo.
- Animaciones de reposo, caminata y salto.
- Dibujado de frames recortados desde spritesheets de `32 x 32`.
- Inversión horizontal del sprite al mirar a la izquierda.

### Física y colisiones

- Gravedad aplicada por frame: `0.5`.
- Fuerza de salto: `7`.
- Velocidad horizontal: `5`.
- El suelo impide que el personaje caiga fuera del mapa.
- Las plataformas permiten aterrizar al descender.
- Los límites laterales impiden salir del mundo.
- Las escaleras tienen barreras sólidas que bloquean los lados y permiten aterrizar sobre sus escalones.
- Los pisos de los edificios utilizan barreras adicionales.

### Efecto parallax

El fondo combina un degradado de cielo con dos capas de imágenes que se repiten horizontalmente:

- Las nubes tienen parallax bajo y movimiento automático hacia la izquierda.
- Las montañas tienen parallax medio y permanecen inmóviles horizontalmente.
- Las capas utilizan mosaicos para cubrir el ancho visible sin espacios.

### Cámara

La cámara horizontal se centra sobre el personaje y se limita al inicio y final del mundo. Así, el usuario nunca observa áreas fuera de los límites del mapa.

### Interacción y paneles

Cuando hay una zona activa y el juego está en estado `PLAYING`, Espacio, el botón táctil `Usar` o el aviso pueden abrir el panel correspondiente. Al abrir un panel:

- El movimiento del personaje se detiene.
- Se carga el título y el contenido de la zona.
- Se reproduce un efecto de sonido.
- Se muestra la animación de entrada.
- Se ocultan temporalmente los controles táctiles.

Al cerrar el panel se vuelve al estado `PLAYING`. También se elimina el foco de los botones o campos para evitar que Espacio active accidentalmente otro elemento.

### Presentación inicial

El letrero `letrero.png` aparece en la primera caída del personaje al piso principal. Tiene una entrada con efecto elástico, permanece visible durante varios segundos y realiza una salida gradual. El letrero se oculta si el jugador abre un panel o entra en una zona interactiva.

## Interfaz adaptable

El proyecto incluye:

- Ajuste del canvas al tamaño real del documento.
- Detección de dispositivos táctiles mediante `(pointer: coarse)`.
- Controles táctiles grandes que aparecen solo en pantallas táctiles.
- Ocultamiento del consejo de teclado en dispositivos táctiles.
- Paneles con máximo ancho y alto adaptables.
- Paneles desplazables cuando el contenido supera la altura disponible.
- Diseño reducido de tarjetas de proyectos en pantallas pequeñas.
- Ajustes específicos para preformateados de habilidades en anchos de `425 px`, `375 px` y `320 px`.
- Eliminación de animaciones cuando el usuario activa `prefers-reduced-motion`.

## Navegadores probados

El proyecto fue probado visualmente en Edge, Vivaldi y Firefox mediante las dimensiones disponibles del canvas y la ventana. Durante estas pruebas se verificaron el ancho y alto del documento, del viewport visual y del canvas.

## Estado actual

La experiencia completa del hub está implementada:

- Carga de recursos y pantalla de bienvenida.
- Movimiento, salto y colisiones.
- Cámara lateral y fondos parallax.
- Animaciones del personaje.
- Música y efectos.
- Controles de teclado y táctiles.
- Zonas interactivas.
- Paneles de perfil, habilidades, experiencia, certificados y contacto.
- Envío de mensajes desde el sitio.

## Archivos principales

```text
Hoja_de_vida_2D/
├── index.html
├── script.js
├── readme.md
├── img/
│   ├── hub.png
│   ├── letrero.png
│   ├── Animacion_del_avatar.png
│   ├── Caminata_del_personaje.png
│   ├── Salto_del_personaje.png
│   ├── Fondo/
│   ├── DiplomaGrado.png
│   ├── RSAprende.png
│   └── certificados y proyectos
└── audio/
    ├── Cavernous_Desert02.mp3
    ├── card-place-3.ogg
    └── phaseJump1.ogg
```

## Creditos y licencia

Los gráficos del escenario son en su mayoría **creación propia**, usando algunos packs como referencia.

| Recurso | Autoría / origen | Licencia o nota |
| --- | --- | --- |
| Terreno, montaña de arena, casa de la primera zona, palmeras y huesos | Creación propia, tomando como referencia [Abandoned Desert 32x32](https://liftyforever.itch.io/ab) de LiftyForever | El autor permite usar y editar el pack en proyectos comerciales, y prohíbe revenderlo |
| Escaleras | Creación propia, tomando como referencia el [Free Graveyard Platformer Tileset](https://www.gameart2d.com/free-graveyard-platformer-tileset.html) de GameArt2D | Los recursos gratuitos de GameArt2D se publican bajo [CC0](https://www.gameart2d.com/license.html) |
| Animaciones del personaje (reposo, caminar y saltar) | Creación propia | — |
| Edificios izquierdo y derecho | Generados con inteligencia artificial(ChatGPT) | ChatGPT permite el uso de imágenes generadas en proyectos personales y profesionales|
| Letrero «Daniel Pizarro Resume» (`letrero.png`) | Generados con inteligencia artificial(Claude) | Claude permite el uso de imágenes generadas en proyectos personales y profesionales |
| Fondo parallax (`fondo/background_orange.png`, `fondo/montanas.png`) | Creación propia, tomando como referencia Abandoned Desert 32x32 de LiftyForever | El autor permite usar y editar el pack en proyectos comerciales, y prohíbe revenderlo |
| Efectos de sonido (`card-place-3.ogg`, `phaseJump1.ogg`) | Efectos de sonido provenientes de [Kenney](https://kenney.nl/) | Los packs de Kenney son CC0 |
| Música de fondo (`Cavernous_Desert02.mp3`) | Canción tomada del autor Fantasy_Origins de OpenGameArt | Los recursos gratuitos de OpenGameArt se publican bajo CC-BY |
| Diplomas, certificados y captura de RSAprende | Documentos y proyecto del autor | Los logotipos y marcas pertenecen a sus respectivos titulares |

**Código:** la base del sistema del personaje (movimiento, gravedad y plataformas) parte de [este tutorial en video](https://www.youtube.com/watch?v=4q2vvZn5aoo&t=703s). El resto —zonas interactivas, paneles, parallax, letrero, formulario, adaptación de la vista y controles táctiles— es desarrollo propio sobre esa base.


## Autor

**Daniel Pizarro**

Ingeniero de Sistemas — Universidad Santiago de Cali
