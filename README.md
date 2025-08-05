# Escena 3D Interactiva con Three.js

Escena 3D interactiva implementada con Three.js que incluye un skybox HDR, modelo 3D animado y efectos de postprocesado.

## Características

- **Skybox HDR**: Fondo panorámico con iluminación basada en imagen
- **Modelo 3D**: Flamingo animado con AnimationMixer
- **Efectos**: Postprocesado con bloom para mejorar la iluminación
- **Controles**: Cámara orbital con rotación automática
- **Interacción**: Eventos de clic y teclado

## Requisitos

- Node.js (versión 14 o superior)
- npm (incluido con Node.js)

## Instalación

1. Clona o descarga este repositorio
2. Abre una terminal en la carpeta del proyecto
3. Instala las dependencias:
```bash
npm install
```

## Ejecución

Para iniciar el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Controles

- **Mouse**: 
  - Click izquierdo + arrastrar: Rotar cámara
  - Click derecho + arrastrar: Pan
  - Rueda del mouse: Zoom
  - Click en objetos: Cambiar color

- **Teclado**:
  - R: Activar/desactivar rotación automática
  - B: Alternar efecto bloom (desactivado -> suave -> intenso)
  - Espacio: Pausar/reanudar animaciones

## Estructura del Proyecto

```
/
├── public/
│   ├── models/
│   │   └── Flamingo.glb    # Modelo 3D del flamingo
│   └── skybox/
│       └── minedump_flats_4k.hdr    # Textura HDR para el skybox
├── index.html
├── main.js                 # Código principal de la escena
├── package.json
└── vite.config.js
```

## Tecnologías Utilizadas

- [Three.js](https://threejs.org/) - Biblioteca 3D
- [Vite](https://vitejs.dev/) - Bundler y servidor de desarrollo
- [GSAP](https://greensock.com/gsap/) - Animaciones

## Créditos

- Modelo Flamingo: three.js examples
- Textura HDR: [HDRIHaven](https://hdrihaven.com/)
