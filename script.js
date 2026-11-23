const GAME_VERSION = "0.3.0";
//Solo de esta manera pude ejecutar los sprites en el navegador porque el navegador los estaba interpretando como módulos javascript y no como imágenes PNG
const spriteWalk = './img/Caminata_del_personaje.png';
const spriteStand = './img/Animacion_del_avatar.png';
const spriteJump = './img/Salto_del_personaje.png';
const hubBackground = './img/hub.png';

const imagePromises = [] // Cada imagen creada se registra aquí para saber cuándo terminó la carga
const hubImage = createImage(hubBackground);

// =====================================================
// FONDO PARALLAX (cielo, nubes y montañas)
// =====================================================
// "y" y height están en coordenadas del MUNDO (igual que hub.png)
const backgroundLayers = [
    {   // Nubes: se desplazan solas hacia la izquierda
        image: createImage('./img/fondo/background_orange.png'),
        parallax: 0.05,    // cuánto sigue a la cámara (0 = fijo)
        autoSpeed: -0.3,   // px por frame; negativo = izquierda
        y: 145, height: 350,
        offset: 0
    },
    {   // Montañas desérticas
        image: createImage('./img/fondo/montanas.png'),
        parallax: 0.2,//Importante para que el fondo se mueva más lento que el personaje y las plataformas
        autoSpeed: 0,
        y: 280, height: 450,   // la base debería quedar cerca de ground.y
        offset: 0
    }
]

function drawBackground() {
    // Cielo: degradado que cubre todo el canvas
    const sky = c.createLinearGradient(0, 0, 0, canvas.height)
    sky.addColorStop(0, '#f4a261')
    sky.addColorStop(1, '#fde7b0')
    c.fillStyle = sky
    c.fillRect(0, 0, canvas.width, canvas.height)

    // Las capas se dibujan en coordenadas del MUNDO, escaladas por el zoom
    c.save()
    c.scale(view.zoom, view.zoom)
    c.imageSmoothingEnabled = !PIXEL_ART

    backgroundLayers.forEach(layer => {
        const img = layer.image
        if (!img.complete || img.naturalWidth === 0) return // aún no carga o no existe

        const tileWidth = Math.round(img.naturalWidth * layer.height / img.naturalHeight)
        layer.offset += layer.autoSpeed

        // Posición del primer mosaico; el módulo hace que la imagen se repita sin fin
        let x = (-camera.x * layer.parallax + layer.offset) % tileWidth//Esto es lo que permite que el fondo se mueva más lento que el personaje y las plataformas, creando un efecto de profundidad
        if (x > 0) x -= tileWidth

        for (; x < view.width; x += tileWidth) {
            // +1 evita rendijas entre mosaicos
            c.drawImage(img, Math.floor(x), layer.y - camera.y, tileWidth + 1, layer.height)
        }
    })

    c.restore()
}

const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

//Tamaño fijo que tendrá el mundo
const world_width = 3282
const world_height = 800

// =====================================================
// VISTA: el zoom sale de la altura real de la ventana
// =====================================================
const VIEW_TOP = 150      // Parte alta del mundo que queda fuera de pantalla (antes era un camera.y fijo)
const PIXEL_ART = true    // true = píxeles nítidos; false = suavizado. Compara y deja el que prefieras
const view = { zoom: 1, width: 0 }   // width = cuánto mundo (en px del mundo) cabe a lo ancho

function resizeCanvas() {
    canvas.width = document.documentElement.clientWidth
    canvas.height = document.documentElement.clientHeight
    // La franja VIEW_TOP → world_height ocupa siempre toda la altura de la ventana
    view.zoom = canvas.height / (world_height - VIEW_TOP)
    view.width = canvas.width / view.zoom
}

resizeCanvas()
window.addEventListener('resize', resizeCanvas)

const gravity = 0.5 //Variable que define la gravedad

const ground = {
    x: 0,
    y: world_height - 67, //Ajusta la imagen y la altura por la que se sostendrá el personaje
    width: world_width, //Ancho grande para todo el mapa
    height: 20
};

function createImage(src) {
    const image = new Image()
    imagePromises.push(new Promise(resolve => {
        image.onload = resolve
        image.onerror = resolve // Si una imagen falla, no se queda cargando para siempre
    }))
    image.src = src
    return image
}

// =====================================================
// SONIDOS
// =====================================================
function createAudio(src, { volume = 1, loop = false } = {}) {
    const audio = new Audio(src)
    audio.volume = volume
    audio.loop = loop
    return audio
}

const sounds = {
    jump:     createAudio('./audio/phaseJump1.ogg',               { volume: 0.5 }),
    interact: createAudio('./audio/card-place-3.ogg',              { volume: 0.5 }),
    music:    createAudio('./audio/Cavernous_Desert02.mp3',      { volume: 0.25, loop: true })
}

function playSound(sound) {
    sound.currentTime = 0
    sound.play().catch(() => {}) // Evita errores si el navegador bloquea el audio
}

// Los navegadores bloquean el audio hasta que el usuario interactúa con la página
let musicStarted = false
function startMusic() {
    if (musicStarted) return
    musicStarted = true
    sounds.music.play().catch(() => { musicStarted = false })
}

// Botón para silenciar la música de fondo
const muteBtn = document.getElementById('mute-btn')

function toggleMusic() {
    sounds.music.muted = !sounds.music.muted
    muteBtn.textContent = sounds.music.muted ? '🔇' : '🔊'
    muteBtn.setAttribute('aria-label', sounds.music.muted ? 'Activar música' : 'Silenciar música')
}

document.addEventListener('visibilitychange', () => {//Esto hace que la música se pause cuando el usuario cambia de pestaña y se reanude cuando vuelve a la pestaña del juego
    if (!musicStarted) return
    if (document.hidden) sounds.music.pause()
    else sounds.music.play().catch(() => {})
})

muteBtn.addEventListener('click', () => {
    startMusic()      // Por si la música aún no ha arrancado
    toggleMusic()
    muteBtn.blur()    // Importante: ver la nota de abajo
})

class platform{
    constructor(x, y, width, height = 20){
        this.position = {x, y}
        this.width = width
        this.height = height
    }
}

const platforms = [
    // =====================================================
    // EDIFICIO IZQUIERDO
    // =====================================================

    //Piso principal
    new platform(910, 563, 420),

    //Techo superior
    new platform(870, 440, 500),

    // =====================================================
    // ESCALERA IZQUIERDA
    // =====================================================
    new platform(730, 695, 60),//El segundo valor que es y es la altura donde va aterrizar el personaje, debe tener un valor más alto, no más bajo
    new platform(790, 660, 60),
    new platform(830, 625, 60),
    new platform(855, 590, 60),

    // =====================================================
    // ESCALERA DERECHA
    // =====================================================
    new platform(1300, 590, 60),
    new platform(1330, 625, 60),
    new platform(1370, 660, 60),
    new platform(1420, 695, 60),

    // =====================================================
    // EDIFICIO DERECHO
    // =====================================================
    //Plataforma inferior
    new platform(2285, 703, 620),

    //Plataforma superior
    new platform(2260, 500, 660)
]

class barrier {
    constructor(x, y, width, height){
        this.position = {x, y}
        this.width = width
        this.height = height
    }
}

// Volúmenes sólidos aproximados a los escalones de las cajas en hub.png.
const stairBarriers = [
    // Escalera izquierda
    new barrier(745, 695, 60, ground.y - 695),
    new barrier(790, 660, 40, 35),
    new barrier(830, 625, 25, 35),
    new barrier(870, 590, 60, 35),

    // Escalera derecha
    new barrier(1315, 590, 30, 35),
    new barrier(1345, 625, 40, 35),
    new barrier(1370, 660, 50, 35),
    new barrier(1400, 695, 60, ground.y - 695)
]

class platformBarrier {
    constructor(x, y, width, height){
        this.position = {x, y}
        this.width = width
        this.height = height
    }
}

// Colisión sólida en los pisos señalados de ambos edificios.
const buildingBarriers = [
    new platformBarrier(902, 563, 420, 40),
    new platformBarrier(2285, 703, 620, ground.y - 703)
]

const solidBarriers = [...stairBarriers, ...buildingBarriers]

class Player {
    constructor() {
        // Estado físico (posición y movimiento)
        this.position = { x: 100, y: 0 }
        this.velocity = { x: 0, y: 1 }
        this.speed = 5
        this.jumpForce = 7
        this.isOnGround = false
        this.direction = 'right'

        //Carga de sprites
        this.imageStand = createImage(spriteStand)
        this.imageWalk = createImage(spriteWalk)
        this.imageJump = createImage(spriteJump)

        //Definición de animaciones (Estado de animación)
        this.animations = {
        stand: {
            image: this.imageStand,
            frames: 4
        },
        walk: {
            image: this.imageWalk,
            frames: 4
        },
        jump: {
            image: this.imageJump,
            frames: 5
        }
    }

    this.currentAnimation = 'stand'
    this.image = this.animations.stand.image
    this.frameCount = this.animations.stand.frames //Sprites que utilizará la animación

        // Tamaño de cada frame EN TU PNG
        this.frameWidth = 32
        this.frameHeight = 32
        
        // Control de animación
        this.frames = 0
        this.frameDelay = 10        // velocidad
        this.frameTimer = 0
        
        //Estas variables controlan el tamaño del personaje
        this.width = 50
        this.height = 80
    }

    setAnimation(name) {
        if (this.currentAnimation !== name) {
            this.currentAnimation = name
            this.image = this.animations[name].image
            this.frameCount = this.animations[name].frames
            this.frames = 0
            this.frameTimer = 0
        }
    }

    draw() {
        c.save() //Guarda el estado del canvas

        if(this.direction === 'left'){
            //Mover el punto de origen antes de invertir
            c.translate(//Ahora los ejes x y y dependen de la cámara
                this.position.x - camera.x + this.width,
                this.position.y - camera.y
            )
            c.scale(-1,1) //Flip horizontal
        }else{
            c.translate(
                this.position.x - camera.x,
                this.position.y - camera.y
            )
        }

        //Recorta el frame actual del sprite
        c.drawImage(
        this.image,
        this.frames * this.frameWidth,
        0,
        this.frameWidth,
        this.frameHeight,
        0,
        0,
        this.width,
        this.height
        )

        c.restore()//Restaura el estado del canvas
    }

    updateAnimation() {
        this.frameTimer++;

        if (this.frameTimer >= this.frameDelay) {
            this.frames++;
            this.frameTimer = 0;
            if (this.frames >= this.frameCount) this.frames = 0;
        }
    }

    update() {
        this.updateAnimation();
        //Movimiento dentro del mundo
        const previousX = this.position.x;
        const previousY = this.position.y;
        const verticalMovement = this.velocity.y;
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        //Límite izquierdo del mundo
        if(this.position.x < 0){
            this.position.x = 0;
        }

        //Límite derecho del mundo
        if(this.position.x + this.width > world_width){//Se utiliza this.width para que el cuerpo del jugador no quede incompleto cuando salga de los bordes de la cámara
            this.position.x = world_width - this.width;
        }
        
        //Gravedad
        this.velocity.y += gravity

        this.isOnGround = false;//Estado inicial: jugador en el aire

        // COLISIÓN CON EL SUELO
        if(this.position.y + this.height + this.velocity.y >= ground.y && this.position.y + this.height <= ground.y){
            this.velocity.y = 0;
            this.position.y = ground.y - this.height;
            this.isOnGround = true;
        }

        
        // COLISIÓN CON LAS PLATAFORMAS
        platforms.forEach(platform => {
            const playerBottom = this.position.y + this.height;
            const nextPlayerBottom = playerBottom + this.velocity.y;

            const playerRight = this.position.x + this.width;
            const playerLeft = this.position.x;

            const platformLeft = platform.position.x;
            const platformRight = platform.position.x + platform.width;

            //El jugador solo aterriza cuando cae sobre la plataforma
            if(
                this.velocity.y >= 0 &&
                playerBottom <= platform.position.y &&
                nextPlayerBottom >= platform.position.y &&
                playerRight > platformLeft &&
                playerLeft < platformRight
            ){
                this.velocity.y = 0;

                this.position.y = platform.position.y - this.height;

                this.isOnGround = true;
            }
        });

        // Las escaleras son sólidas: bloquean los lados y la parte inferior,
        // pero permiten aterrizar sobre sus escalones.
        solidBarriers.forEach(barrier => {
            const playerLeft = this.position.x;
            const playerRight = playerLeft + this.width;
            const playerTop = this.position.y;
            const playerBottom = playerTop + this.height;
            const barrierLeft = barrier.position.x;
            const barrierRight = barrierLeft + barrier.width;
            const barrierTop = barrier.position.y;
            const barrierBottom = barrierTop + barrier.height;
            const overlapsHorizontally = playerRight > barrierLeft && playerLeft < barrierRight;
            const overlapsVertically = playerBottom > barrierTop && playerTop < barrierBottom;

            if (
                verticalMovement < 0 &&
                previousY >= barrierBottom &&
                playerTop < barrierBottom &&
                overlapsHorizontally
            ) {
                this.position.y = barrierBottom;
                this.velocity.y = 0;
            } else if (
                verticalMovement >= 0 &&
                previousY + this.height <= barrierTop &&
                playerBottom > barrierTop &&
                overlapsHorizontally
            ) {
                this.position.y = barrierTop - this.height;
                this.velocity.y = 0;
                this.isOnGround = true;
            } else if (overlapsVertically && this.velocity.x > 0 &&
                previousX + this.width <= barrierLeft && playerRight > barrierLeft) {
                this.position.x = barrierLeft - this.width;
            } else if (overlapsVertically && this.velocity.x < 0 &&
                previousX >= barrierRight && playerLeft < barrierRight) {
                this.position.x = barrierRight;
            }
        });
        
        //Estado de animación
        if (!this.isOnGround) {
            this.setAnimation('jump')
        } else if (//this.isOnGround && this.velocity.x !== 0
            this.velocity.x !== 0) {
            this.setAnimation('walk')
        } else {
            this.setAnimation('stand')
        }

        this.draw();
    }
}

const player = new Player()

const camera = {//Esto permitirá que la cámara mire cierta parte específica del mundo
    x:0,
    y:VIEW_TOP   // Parte alta del mundo que se ve (ver "VISTA")
}

const keys = {
    right: { pressed: false },
    left: { pressed: false }
}

// =====================================================
// ZONAS INTERACTIVAS
// =====================================================
// Son hitboxes invisibles
// y = un poco por encima de la cabeza del jugador (ahí sale el aviso)
// y + height = suelo donde pisa el jugador
const DEBUG_ZONES = false // Dibuja las hitboxes.

let gameState = 'PLAYING' // 'PLAYING' o la sección abierta: 'ABOUT', 'SKILLS'...
let activeZone = null     // Zona donde está el jugador ahora mismo (o null)

const interactiveZones = [
    {   // Zona 1
        object: 'Cartel',
        state: 'ABOUT',
        x: 490, y: 640, width: 124, height: 93,
        title: 'A lo que me dedico',
        content: `<p>Soy un Ingeniero de Sistemas recién graduado de la Universidad Santiago de Cali que busca oportunidades para aplicar mis conocimientos y crecer profesionalmente en el desarrollo de software o desarrollo web.Me especializo en las siguientes áreas: </p>
                   <h2>Lenguajes de programación:</h2>
                   <p>Desarrollo soluciones eficientes y estructuradas enfocadas en la resolución de problemas complejos</p>
                   <p>C++, Java, Python</p>
                   <h2>Desarrollo web:</h2>
                   <p>Diseño e implemento interfaces de usuario y añado componenetes dínamicos como menus interactivos o validaciones de formularios</p>
                   <p>HTML, CSS, JavaScript</p>
                   <h2>Análisis de Datos:</h2>
                   <p>Diseño y gestiono bases de datos y análisis de información para tomar decisiones informadas</p>
                   <p>Excel, Power BI, MySQL, Python</p>`
    },
    {   // Zona 2
        object: 'Mesa',
        state: 'SKILLS',
        x: 940, y: 470, width: 95, height: 93,
        title: 'Lenguajes',
        content: `<pre id ="skills-bar">
                   C++        ███████████<span class="bar-remainder">███</span>
                   Java       ███████<span class="bar-remainder">███████</span>
                   Python     █████████<span class="bar-remainder">█████</span>
                   HTML       ███████████<span class="bar-remainder">███</span>
                   CSS        ███████████<span class="bar-remainder">███</span>
                   JavaScript █████████<span class="bar-remainder">█████</span>
                   </pre>`
    },
    {   // Zona 2.1
        object: 'Mesa 1',
        state: 'SKILLS 1',
        x: 1055, y: 470, width: 95, height: 93,
        title: 'Competencias',
        content: `<pre id ="skills-bar-1">
                   Gestión del tiempo       ███████████<span class="bar-remainder">███</span>
                   Excel                    ███████<span class="bar-remainder">███████</span>
                   Base de datos            █████████<span class="bar-remainder">█████</span>
                   Elaboración de informes  ███████████<span class="bar-remainder">███</span>
                   Power BI                 █████████<span class="bar-remainder">█████</span>
                   DevOps                   ███████<span class="bar-remainder">███████</span></pre>`
    },
    {   // Zona 3
        object: 'Señal',
        state: 'EXPERIENCE',
        x: 1608, y: 640, width: 124, height: 93,
        title: 'Experiencia',
        content: `<article class="project-card">
                  <img class="project-image" src="./img/RSAprende.png" alt="Captura de la plataforma RS Aprende">
                  <div class="project-details">
                          <h3>RSAprende</h3>
                          <p>RSAprende es una plataforma web interactiva orientada a la enseñanza del algoritmo de encriptación RSA. Su propósito es facilitar la comprensión del proceso de generación de claves, cifrado y descifrado de datos.</p>
                          <a class="project-link" href="https://rsaprende.up.railway.app/" target="_blank" rel="noopener noreferrer">Ver</a>
                      </div>
                  </article>`
    },
    {   // Zona 4
        object: 'Cuadro',
        state: 'CERTIFICATES',
        x: 2385, y: 590, width: 95, height: 143,
        title: 'Formación académica',
        content: `<article class="project-card">
                  <img class="project-image" src="./img/DiplomaGrado.png" alt="Diploma de grado">
                  <div class="project-details">
                          <h3>Diploma de grado</h3>
                          <p>Este diploma certifica que recibí el título de grado en Ingenierío de Sistemas por parte de la universidad Santiago de Cali el 4 de Septiembre  de 2025, un grado oficial respaldado por el ministerio de Educación Nacional de la República de Colombia.</p>
                      </div>
                  </article>`
    },
    {   // Zona 4.1
        object: 'Cuadros 1',
        state: 'CERTIFICATES',
        x: 2547, y: 590, width: 95, height: 143,
        title: 'Lenguajes de programación',
        content: `<article class="project-card">
                  <img class="project-image" src="./img/AprendeSQL.png" alt="Aprende SQL">
                  <div class="project-details">
                          <h3>Aprende SQL</h3>
                          <p>Este certificado certifica que estoy capacitado para el manejo de SQL, adquiriendo conocimientos sobre consultas, manipulación de datos, estructura de tabas, etc.</p>
                      </div>
                  </article>
                  <article class="project-card">
                  <img class="project-image" src="./img/PromptEngineering.png" alt="Ingeniería de Prompt">
                  <div class="project-details">
                          <h3>Ingeniería de Prompt</h3>
                          <p>Este curso evidencia que estoy capacitado para el diseño y optimización de prompts para modelos de lenguaje, adquiriendo conocimientos sobre técnicas de prompt engineering.</p>
                      </div>
                  </article>
                  <br>
                  <br>
                  <article class="project-card">
                  <img class="project-image" src="./img/WebDevelopmentFundamentals.png" alt="Fundamentos de desarrollo web">
                  <div class="project-details">
                          <h3>Fundamentos de desarrollo web</h3>
                          <p>Este programa consolida que estoy capacitado para el desarrollo web, adquiriendo conocimientos sobre HTML, CSS, y JavaScript.</p>
                      </div>
                  </article>
                  <br>
                  <br>
                  <article class="project-card">
                  <img class="project-image" src="./img/DataAnalysis.png" alt="Análisis de datos">
                  <div class="project-details">
                          <h3>Análisis de datos</h3>
                          <p>Este certificado consolida que estoy capacitado para el análisis de datos, adquiriendo conocimientos sobre técnicas de visualización, estadística y machine learning. Asímismo certifica que tengo manejo en el uso de herramientas de análisis de datos como MySQL, Python, Excel y Power BI.</p>
                      </div>
                  </article>`
    },
    {   // Zona 4.2
        object: 'Cuadros 1',
        state: 'CERTIFICATES',
        x: 2705, y: 590, width: 95, height: 143,
        title: 'Otras habilidades',
        content: `<article class="project-card">
                  <img class="project-image" src="./img/Excel.png" alt="Excel">
                  <div class="project-details">
                          <h3>Excel</h3>
                          <p>Este curso evidencia que estoy capacitado para el manejo de Excel, adquiriendo conocimientos sobre funciones, tablas dinámicas, gráficos y análisis de datos.</p>
                      </div>
                  </article>
                  <br>
                  <br>
                  <article class="project-card">
                  <img class="project-image" src="./img/Power_BI.png" alt="Power BI">
                  <div class="project-details">
                          <h3>Power BI</h3>
                          <p>Este curso certifica que estoy capacitado para el uso de Power BI, adquiriendo conocimientos sobre creación de informes, visualización de datos y análisis empresarial.</p>
                      </div>
                  </article>`
    },
    {   // Zona 5: Contacto
        object: 'Letrero de correo',
        state: 'CONTACT',
        x: 3230, y: 640, width: 124, height: 93,   // ← AJUSTA x al letrero
        title: 'Contacto',
        content: `<form id="contact-form" class="contact-form">
                    <label for="contact-email">Tu correo</label>
                    <input id="contact-email" name="email" type="email" required maxlength="120" autocomplete="email" placeholder="nombre@correo.com">

                    <label for="contact-subject">Asunto</label>
                    <input id="contact-subject" name="subject" type="text" required maxlength="120" placeholder="¿Sobre qué quieres hablar?">

                    <label for="contact-message">Mensaje</label>
                    <textarea id="contact-message" name="message" required minlength="10" maxlength="2000" rows="6" placeholder="Escribe tu mensaje..."></textarea>

                    <input class="contact-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">

                    <div class="contact-actions">
                        <p id="contact-status" class="contact-status" role="status" aria-live="polite"></p>
                        <button class="project-link contact-send" type="submit">Enviar mensaje ▶</button>
                    </div>
                  </form>`
    }
]

// Colisión AABB
function rectsOverlap(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y
}

//Este fragmento de código se encarga de verificar si el jugador está dentro de alguna zona interactiva y asigna la zona activa a la variable activeZone. Si no hay ninguna zona activa, se asigna null.
function checkInteractiveZones() {
    const playerBox = {
        x: player.position.x,
        y: player.position.y,
        width: player.width,
        height: player.height
    }
    activeZone = interactiveZones.find(zone => rectsOverlap(playerBox, zone)) || null
}

//Este fragmento de código se encarga de abrir y cerrar el panel de información cuando el jugador interactúa con una zona activa. Cuando se abre un panel, se actualiza el estado del juego y se muestra el contenido correspondiente a la zona activa. Cuando se cierra el panel, se vuelve al estado de juego normal.
const panel = document.getElementById('panel')
const panelTitle = document.getElementById('panel-title')
const panelContent = document.getElementById('panel-content')

function openPanel(zone) {
    gameState = zone.state
    panelTitle.textContent = zone.title
    panelContent.innerHTML = zone.content
    panel.classList.toggle('project-panel', zone.state === 'EXPERIENCE')
    panel.classList.add('open')
    playSound(sounds.interact)

    // Contacto: enfoca el correo. El retraso evita que el Espacio que abrió el panel se escriba dentro del campo
    if (zone.state === 'CONTACT') {
        setTimeout(() => panelContent.querySelector('input')?.focus({ preventScroll: true }), 100)
    }
}

function closePanel() {
    gameState = 'PLAYING'
    panel.classList.remove('open')
    panel.classList.remove('project-panel')
    playSound(sounds.interact)

    if (document.activeElement) document.activeElement.blur() // Evita que un campo conserve el foco del teclado. Si se cierra con Esc a medias, se pierde lo escrito, porque el formulario se recrea vacío al reabrirlo.
}

// =====================================================
// FORMULARIO DE CONTACTO (Web3Forms)
// =====================================================
const CONTACT_ENDPOINT = 'https://api.web3forms.com/submit'
const CONTACT_ACCESS_KEY = '05efcb8e-250c-4a89-9d6c-3432662c01e5' 
const CONTACT_FALLBACK_EMAIL = 'danielpizarob@gmail.com'

panelContent.addEventListener('submit', async (event) => {
    event.preventDefault()
    const form = event.target
    if (form.id !== 'contact-form') return

    const data = Object.fromEntries(new FormData(form))
    if (data.website) return // Trampa: un humano nunca llena este campo

    const status = form.querySelector('#contact-status')
    const sendBtn = form.querySelector('button[type="submit"]')

    sendBtn.disabled = true
    status.className = 'contact-status'
    status.textContent = 'Enviando...'

    try {
        const response = await fetch(CONTACT_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                access_key: CONTACT_ACCESS_KEY,
                subject: `[Hoja de vida 2D] ${data.subject}`,
                email: data.email,
                message: data.message
            })
        })
        const result = await response.json()
        if (!result.success) throw new Error(result.message)

        form.reset()
        status.className = 'contact-status ok'
        status.textContent = '¡Mensaje enviado! Gracias por escribirme.'
        playSound(sounds.interact)
    } catch (error) {
        status.className = 'contact-status error'
        status.textContent = `No se pudo enviar. Escríbeme a ${CONTACT_FALLBACK_EMAIL}`
    } finally {
        sendBtn.disabled = false
    }
})

const panelCloseBtn = document.getElementById('panel-close')
panelCloseBtn.addEventListener('click', () => {
    closePanel()
    panelCloseBtn.blur() // Mismo caso que muteBtn: si conserva el foco, Espacio volvería a "hacer clic" en él
})

const isTouchDevice = matchMedia('(pointer: coarse)').matches

function drawInteractionPrompt() {
    if (!activeZone || gameState !== 'PLAYING') return

    const text = isTouchDevice ? 'Toca "Usar"' : 'Presiona Espacio'
    // Se dibuja en coordenadas de pantalla (no del mundo) para que el texto conserve su tamaño con cualquier zoom
    const x = (activeZone.x + activeZone.width / 2 - camera.x) * view.zoom
    const y = (activeZone.y - camera.y) * view.zoom - 12

    c.save()
    c.font = '16px monospace'
    c.textAlign = 'center'
    const boxWidth = c.measureText(text).width + 16
    c.fillStyle = 'rgba(0, 0, 0, 0.75)'
    c.fillRect(x - boxWidth / 2, y - 20, boxWidth, 26)
    c.fillStyle = '#fff'
    c.fillText(text, x, y - 2)
    c.restore()
}

function drawZonesDebug() {
    if (!DEBUG_ZONES) return
    c.save()
    c.lineWidth = 2
    interactiveZones.forEach(zone => {
        c.strokeStyle = zone === activeZone ? 'lime' : 'red'
        c.strokeRect(zone.x - camera.x, zone.y - camera.y, zone.width, zone.height)
    })
    c.restore()
}

// =====================================================
// LETRERO (aparece al tocar el piso)
// =====================================================
const logoImage = createImage('./img/letrero.png')
const LOGO_ONLY_ONCE = true     // false = reaparece cada vez que aterriza en el piso
const LOGO_IN_FRAMES = 30       // duración de la entrada
const LOGO_HOLD_FRAMES = 240    // se queda visible ~4 s a 60 fps
const LOGO_OUT_FRAMES = 15      // duración de la salida
/*
Como el personaje arranca en y: 0, cae al cargar la página. 
El letrero aparecerá en esa primera caída al piso, como una presentación.
*/

const logo = {
    state: 'hidden',   // 'hidden' | 'in' | 'visible' | 'out'
    timer: 0,
    scale: 0,
    played: false,
    wasOnFloor: false
}

// Pasa un poco de 1 y vuelve: efecto "pop" (igual que el panel de CSS)
function easeOutBack(t) {
    const c1 = 1.70158
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function setLogoState(state) {
    logo.state = state
    logo.timer = 0
}

function updateLogo() {
    // ¿Está sobre el piso principal (y no sobre una plataforma)?
    const onFloor = player.isOnGround &&
        Math.abs(player.position.y + player.height - ground.y) < 1

    // Disparador: el momento en que toca el piso
    if (onFloor && !logo.wasOnFloor && logo.state === 'hidden' &&
        !(LOGO_ONLY_ONCE && logo.played)) {
        logo.played = true
        setLogoState('in')
    }
    logo.wasOnFloor = onFloor

    // Se esconde si se abre un panel o el jugador entra a una zona interactiva
    if ((gameState !== 'PLAYING' || activeZone) &&
        (logo.state === 'in' || logo.state === 'visible')) {
        setLogoState('out')
    }

    logo.timer++
    if (logo.state === 'in') {
        const t = Math.min(logo.timer / LOGO_IN_FRAMES, 1)
        logo.scale = easeOutBack(t)
        if (t >= 1) setLogoState('visible')
    } else if (logo.state === 'visible') {
        logo.scale = 1
        if (logo.timer >= LOGO_HOLD_FRAMES) setLogoState('out')
    } else if (logo.state === 'out') {
        logo.scale -= 1 / LOGO_OUT_FRAMES
        if (logo.scale <= 0) {
            logo.scale = 0
            setLogoState('hidden')
        }
    }
}

function drawLogo() {
    if (logo.state === 'hidden' || logo.scale <= 0 || !logoImage.naturalWidth) return

    const width = Math.min(520, canvas.width * 0.7)//Dibuja el ancho del letrero con un máximo de 520px y un mínimo del 70% del ancho del canvas
    const height = width * logoImage.naturalHeight / logoImage.naturalWidth

    c.save()
    c.globalAlpha = Math.min(1, logo.scale)
    c.translate(canvas.width / 2, canvas.height / 2)//Mueve el punto de origen al centro del canvas
    c.scale(logo.scale, logo.scale)
    c.drawImage(logoImage, -width / 2, -height / 2, width, height)
    c.restore()
}

const controlsHint = document.getElementById('controls-hint')
let hintDismissed = false

function dismissControlsHint() {
    if (hintDismissed) return
    hintDismissed = true
    controlsHint.classList.add('hidden')
}

// Acciones compartidas por el teclado y los botones táctiles
function pressDirection(side, pressed) {   // side: 'left' | 'right'
    keys[side].pressed = pressed
    if (pressed) player.direction = side
}

function jump() {
    if (player.isOnGround) {
        player.velocity.y = -player.jumpForce
        playSound(sounds.jump)
    }
}

addEventListener('keydown', ({ keyCode, repeat, target }) => {
    startMusic()
    if (keyCode === 37 || keyCode === 38 || keyCode === 39) dismissControlsHint()

    const isTyping = target.matches?.('input, textarea')

    // Con un panel abierto solo se escuchan las teclas de cierre
    if (gameState !== 'PLAYING') {
        if (isTyping) {   // escribiendo: el Espacio es un espacio, solo Esc cierra
            if (!repeat && keyCode === 27) closePanel()
            return
        }
        if (!repeat && (keyCode === 32 || keyCode === 27)) closePanel() // Espacio o Esc
        return
    }

    switch (keyCode) {
        case 32: // interactuar
            if (!repeat && activeZone) openPanel(activeZone)
            break
        case 37: // izquierda
            pressDirection('left', true)
            break
        case 39: // derecha
            pressDirection('right', true)
            break
        case 38: // salto
            jump()
            break
        case 77: // M: silenciar música
            toggleMusic()
            /*Después de hacer clic, el botón conserva el foco del teclado. 
            Sin muteBtn.blur(), al presionar Espacio el navegador 
            “haría clic” en el botón en lugar de interactuar con la zona, y 
            se activaría el silencio sin querer. */
            break
    }
})

addEventListener('keyup', ({ keyCode }) => {
    switch (keyCode) {
        case 37:
            keys.left.pressed = false
            break
        case 39:
            keys.right.pressed = false
            break
    }
})

// =====================================================
// CONTROLES TÁCTILES (solo se muestran en pantallas táctiles, ver CSS)
// =====================================================
const touchActions = {
    left:     { down: () => pressDirection('left', true),  up: () => pressDirection('left', false) },
    right:    { down: () => pressDirection('right', true), up: () => pressDirection('right', false) },
    jump:     { down: jump },
    interact: { down: () => { if (activeZone) openPanel(activeZone) } }
}

document.querySelectorAll('#touch-controls button').forEach(button => {
    const action = touchActions[button.dataset.action]

    button.addEventListener('pointerdown', (event) => {
        event.preventDefault()
        startMusic()
        dismissControlsHint()
        if (gameState !== 'PLAYING') return
        button.setPointerCapture(event.pointerId)   // el soltar se detecta aunque el dedo se deslice fuera del botón
        action.down()
    })

    // Soltar siempre se procesa, incluso si entretanto se abrió un panel
    button.addEventListener('pointerup', () => action.up?.())
    button.addEventListener('pointercancel', () => action.up?.())
})

document.getElementById('touch-controls').addEventListener('contextmenu', (event) => event.preventDefault())

const FRAME_TIME = 1000 / 60   // el juego está calibrado a 60 ticks por segundo
let lastTime = 0

function animate(timestamp = 0) {
    requestAnimationFrame(animate)

    // En monitores de más de 60 Hz salta los frames sobrantes
    const elapsed = timestamp - lastTime
    if (elapsed < FRAME_TIME - 1) return //El -1 da tolerancia a la irregularidad de requestAnimationFrame.
    lastTime = timestamp - (elapsed % FRAME_TIME) //Restar el sobrante (elapsed % FRAME_TIME) hace que el promedio sea 60 ticks/s también a 144 Hz.

    c.clearRect(0, 0, canvas.width, canvas.height)


    drawBackground()

    // Todo lo que vive en el mundo se dibuja escalado por el zoom (ver "VISTA")
    c.save()
    c.scale(view.zoom, view.zoom)
    c.imageSmoothingEnabled = !PIXEL_ART

    //Dibujar fondo del HUB con tamaño de 3282 × 800 y se desplaza visualmente con la posición de la cámara
    c.drawImage(
    hubImage,
    -camera.x,
    -camera.y,
    world_width,
    world_height
    )

    player.velocity.x = 0

    // Solo se mueve si no hay un panel abierto
    if (gameState === 'PLAYING') {
        if (keys.right.pressed){
            player.velocity.x = player.speed
        }
        if (keys.left.pressed){
            player.velocity.x = -player.speed
        }
    }


    player.update()

    checkInteractiveZones()
    updateLogo()
    drawZonesDebug()

    c.restore()   // Fin del mundo: lo siguiente se dibuja en coordenadas de pantalla

    drawInteractionPrompt()
    drawLogo()

    // Actualizar cámara
    camera.x = player.position.x - view.width / 2

    //Límite derecho (view.width es el ancho del mundo que cabe en pantalla con el zoom actual)
    const maxCameraX = world_width - view.width

    if(camera.x > maxCameraX){
        camera.x = maxCameraX
    }

    //Límite izquierdo de la cámara. Va al final: si la vista fuera más ancha que el mundo, gana el 0
    if(camera.x < 0){//Evita que la cámara mire antes del inicio del mundo
        camera.x = 0
    }
}

const loadingScreen = document.getElementById('loading')

//Esto hace que el juego no arranque hasta que todas las imágenes estén cargadas, evitando que se vea un fondo en blanco o que los sprites no aparezcan
Promise.all(imagePromises).then(() => {
    loadingScreen.classList.add('hidden')
    animate()
    setTimeout(dismissControlsHint, 10000) // Ver 6.3.4
})
