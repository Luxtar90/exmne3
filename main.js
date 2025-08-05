/**
 * Escena 3D interactiva con Three.js
 * Implementa una escena con modelo animado, skybox HDR, postprocesado e interacción
 */

// Importación de librerías necesarias
import * as THREE from 'three';              // Biblioteca principal Three.js
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';     // Control orbital de cámara
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';           // Cargador de modelos GLTF
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';           // Cargador de texturas HDR
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';   // Compositor de efectos
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';         // Paso de renderizado básico
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'; // Efecto de bloom
import { gsap } from 'gsap';                 // Biblioteca para animaciones

// Variables globales para la escena
let scene;      // Escena principal
let camera;     // Cámara perspectiva
let renderer;   // Renderizador WebGL
let controls;   // Controles orbitales
let composer;   // Compositor de efectos de postprocesado
let mixer;      // Mezclador de animaciones para el modelo
let clock;      // Reloj para animaciones
let modelo3D;   // Referencia al modelo del flamingo

/**
 * Inicializa la escena 3D y configura todos los componentes necesarios
 * - Configura la escena, cámara y renderizador
 * - Establece los controles orbitales
 * - Configura la iluminación
 * - Carga el skybox HDR y el modelo 3D
 * - Inicializa los efectos de postprocesado
 */
function init() {
    // Crear escena
    scene = new THREE.Scene();
    
    // Configurar cámara
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);

    // Configurar renderer
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 0.15;
    document.body.appendChild(renderer.domElement);

    // Controles de órbita
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI * 0.6;
    controls.minDistance = 5;
    controls.maxDistance = 30;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Reloj para animaciones
    clock = new THREE.Clock();

    // Configurar iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.05);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.2);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Cargar Skybox
    cargarSkybox();

    // Cargar modelo 3D
    cargarModelo();

    // Configurar post-procesado
    configurarPostProcesado();

    // Event listeners
    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('click', onDocumentClick, false);
    document.addEventListener('keydown', onKeyDown, false);
}

/**
 * Carga y configura el skybox usando una textura HDR
 * La textura se usa tanto para el fondo como para la iluminación basada en imagen
 */
function cargarSkybox() {
    // Usar textura HDR para el skybox
    const loader = new RGBELoader();
    loader.load('/skybox/minedump_flats_4k.hdr', function(texture) {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.background = texture;
        scene.environment = texture; // Para reflexiones en materiales
        
        // Configurar la textura HDR
        texture.encoding = THREE.LinearEncoding;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.flipY = false;
    });
}

/**
 * Carga el modelo 3D del flamingo y configura sus animaciones
 * - Ajusta la escala y posición del modelo
 * - Configura el AnimationMixer para reproducir las animaciones incluidas
 */
function cargarModelo() {
    const loader = new GLTFLoader();
    
    loader.load('/models/Flamingo.glb', (gltf) => {
        modelo3D = gltf.scene;
        modelo3D.scale.set(0.01, 0.01, 0.01);
        modelo3D.position.set(0, 2, 0);
        modelo3D.rotation.y = Math.PI / 4;
        scene.add(modelo3D);

        // Configurar animaciones
        mixer = new THREE.AnimationMixer(modelo3D);
        const clips = gltf.animations;
        if (clips && clips.length > 0) {
            const clip = clips[0];
            const action = mixer.clipAction(clip);
            action.play();
        }
    });
}

/**
 * Configura los efectos de postprocesado
 * - Inicializa el EffectComposer
 * - Configura el UnrealBloomPass para efectos de brillo
 * - Ajusta parámetros para un efecto visual mejorado
 */
function configurarPostProcesado() {
    composer = new EffectComposer(renderer);
    
    // Paso de renderizado base
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // Efecto de bloom mejorado
    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.2,    // intensidad muy reducida para un efecto sutil
        0.4,    // radio aumentado para suavizar
        0.4     // umbral aumentado para evitar bloom excesivo
    );
    
    // Configuración personalizada del bloom
    bloomPass.threshold = 0.4;
    bloomPass.strength = 0.2;
    bloomPass.radius = 0.4;
    composer.addPass(bloomPass);
}

/**
 * Maneja los eventos de clic en la escena
 * - Utiliza Raycaster para detectar objetos bajo el cursor
 * - Cambia el color del objeto clickeado
 * - Anima la escala del objeto para dar feedback visual
 * @param {MouseEvent} event - Evento del clic del mouse
 */
function onDocumentClick(event) {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
        const objeto = intersects[0].object;
        // Cambiar color y escala al hacer clic
        if (objeto.material) {
            objeto.material.color.setHex(Math.random() * 0xffffff);
            // Animar escala
            gsap.to(objeto.scale, {
                x: 1.5,
                y: 1.5,
                z: 1.5,
                duration: 0.3,
                yoyo: true,
                repeat: 1,
                ease: "power2.inOut"
            });
        }
    }
}

/**
 * Maneja los eventos de teclado para controlar la escena
 * - 'R': Activa/desactiva la rotación automática
 * - 'B': Cambia la intensidad del efecto bloom
 * - 'Espacio': Pausa/reanuda las animaciones
 * @param {KeyboardEvent} event - Evento de teclado
 */
function onKeyDown(event) {
    switch(event.key.toLowerCase()) {
        case 'r': // Reiniciar rotación automática
            controls.autoRotate = !controls.autoRotate;
            break;
        case 'b': // Alternar estados del bloom
            const bloomPass = composer.passes.find(pass => pass instanceof UnrealBloomPass);
            if (bloomPass) {
                if (!bloomPass.enabled) {
                    // Activar bloom suave
                    bloomPass.enabled = true;
                    bloomPass.strength = 0.2;
                } else if (bloomPass.strength === 0.2) {
                    // Cambiar a bloom intenso
                    bloomPass.strength = 1.0;
                } else {
                    // Desactivar bloom
                    bloomPass.enabled = false;
                }
            }
            break;
        case ' ': // Espacio - Pausar/reanudar animaciones
            if (mixer) {
                mixer.timeScale = (mixer.timeScale === 0) ? 1 : 0;
            }
            break;
    }
}

// Manejar redimensionamiento de ventana
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Función principal del bucle de animación
 * - Actualiza las animaciones del modelo
 * - Actualiza los controles orbitales
 * - Renderiza la escena con efectos de postprocesado
 */
function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    if (mixer) {
        mixer.update(delta);
    }

    controls.update();

    // Usar EffectComposer en lugar de renderer
    composer.render();
}

// Iniciar aplicación
init();
animate();
