
import './style.css'
import { App } from './core/App'

new App()








// import './style.css'

// import * as THREE from 'three'
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
// import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
// import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
// import gsap from 'gsap'

// // ======================================================
// // ASSET MANAGER - Texture Loading & Memory Management
// // ======================================================
// class AssetManager {
//   constructor() {
//     this.textures = new Map()
//     this.loadingManager = new THREE.LoadingManager()
//     this.loader = new THREE.TextureLoader(this.loadingManager)
//   }

//   loadTexture(key, url, fallbackColor = null) {
//     return new Promise((resolve) => {
//       if (this.textures.has(key)) {
//         resolve(this.textures.get(key))
//         return
//       }

//       this.loader.load(url,
//         (texture) => {
//           this.textures.set(key, texture)
//           resolve(texture)
//         },
//         undefined,
//         (error) => {
//           console.warn(`Failed to load texture ${url}:`, error)
//           if (fallbackColor) {
//             const canvasTexture = this.createFallbackTexture(fallbackColor)
//             this.textures.set(key, canvasTexture)
//             resolve(canvasTexture)
//           } else {
//             resolve(null)
//           }
//         }
//       )
//     })
//   }

//   createFallbackTexture(color) {
//     const canvas = document.createElement('canvas')
//     canvas.width = 512
//     canvas.height = 512
//     const ctx = canvas.getContext('2d')
//     ctx.fillStyle = color
//     ctx.fillRect(0, 0, canvas.width, canvas.height)
    
//     // Add some noise for visual interest
//     for (let i = 0; i < 500; i++) {
//       ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`
//       ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
//     }
    
//     const texture = new THREE.CanvasTexture(canvas)
//     texture.needsUpdate = true
//     return texture
//   }

//   disposeTexture(key) {
//     const texture = this.textures.get(key)
//     if (texture) {
//       texture.dispose()
//       this.textures.delete(key)
//     }
//   }

//   disposeAll() {
//     this.textures.forEach((texture) => texture.dispose())
//     this.textures.clear()
//   }
// }

// // ======================================================
// // SHADER DEFINITIONS - Atmosphere & Glow Effects
// // ======================================================
// const atmosphereVertexShader = `
//   varying vec3 vNormal;
//   varying vec3 vViewPosition;
  
//   void main() {
//     vNormal = normalize(normalMatrix * normal);
//     vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
//     vViewPosition = -mvPosition.xyz;
//     gl_PointSize = 1.0;
//     gl_Position = projectionMatrix * mvPosition;
//   }
// `

// const atmosphereFragmentShader = `
//   uniform vec3 uGlowColor;
//   uniform float uIntensity;
//   uniform float uFalloff;
//   varying vec3 vNormal;
//   varying vec3 vViewPosition;
  
//   void main() {
//     vec3 normal = normalize(vNormal);
//     vec3 viewDir = normalize(vViewPosition);
//     float fresnel = pow(1.0 - abs(dot(normal, viewDir)), uFalloff);
//     float alpha = fresnel * uIntensity;
//     gl_FragColor = vec4(uGlowColor, alpha);
//   }
// `

// // Selective bloom layer - only objects with bloomLayer = 1 will bloom
// const BLOOM_LAYER = 1

// // ======================================================
// // CINEMATIC CAMERA CONTROLLER - Smooth Planet Focus
// // ======================================================
// class CinematicCameraController {
//   constructor(camera, controls) {
//     this.camera = camera
//     this.controls = controls
//     this.isAnimating = false
//     this.animationId = null
//     this.followTarget = null
//     this.offsetDistance = 25
//   }

//   focusOnPlanet(planet, targetDistance = null) {
//     if (this.isAnimating) {
//       gsap.killTweensOf(this)
//       this.isAnimating = false
//     }

//     const distance = targetDistance || this.offsetDistance
//     const startPosition = this.camera.position.clone()
//     const startTarget = this.controls.target.clone()
    
//     // Store the planet reference for follow mode (optional)
//     this.followTarget = planet
    
//     // Calculate ideal camera position relative to planet
//     const directionToCamera = new THREE.Vector3(1, 1, 1).normalize()
//     const targetCameraPos = planet.position.clone().add(directionToCamera.multiplyScalar(distance))
//     const targetTarget = planet.position.clone()

//     this.isAnimating = true
    
//     // Use GSAP for smooth, frame-rate independent animation
//     gsap.to({}, {
//       duration: 1.5,
//       ease: "power2.inOut",
//       onUpdate: () => {
//         // This would require a tweened property - using progress callback instead
//       },
//       onComplete: () => {
//         this.isAnimating = false
//       }
//     })
    
//     // Manual interpolation for camera movement
//     let startTime = null
//     const duration = 1500
    
//     const animateFocus = (timestamp) => {
//       if (!startTime) startTime = timestamp
//       const elapsed = timestamp - startTime
//       const t = Math.min(1, elapsed / duration)
//       const eased = this.easeInOutCubic(t)
      
//       // Interpolate camera position
//       this.camera.position.lerpVectors(startPosition, targetCameraPos, eased)
      
//       // Interpolate controls target
//       this.controls.target.lerpVectors(startTarget, targetTarget, eased)
//       this.controls.update()
      
//       if (t < 1) {
//         requestAnimationFrame(animateFocus)
//       } else {
//         this.isAnimating = false
//         this.followTarget = planet
//       }
//     }
    
//     requestAnimationFrame(animateFocus)
//   }
  
//   easeInOutCubic(x) {
//     return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
//   }
  
//   updateFollow() {
//     if (this.followTarget && !this.isAnimating) {
//       // Optional: Maintain focus on moving planet
//       this.controls.target.copy(this.followTarget.position)
//       this.controls.update()
//     }
//   }
// }

// // ======================================================
// // APPLICATION STATE MANAGER
// // ======================================================
// class SpaceExplorerApp {
//   constructor() {
//     this.scene = null
//     this.camera = null
//     this.renderer = null
//     this.composer = null
//     this.controls = null
//     this.cinematicController = null
//     this.assetManager = null
//     this.raycaster = null
    
//     // Object tracking with proper disposal
//     this.sceneObjects = new Set()
//     this.lights = new Set()
//     this.pointsClouds = new Set()
    
//     // Solar system specific data
//     this.planets = []
//     this.sun = null
    
//     // Background stars (persistent, not recreated)
//     this.backgroundStars = null
    
//     this.currentPage = 'home'
//     this.clock = new THREE.Clock()
    
//     this.init()
//   }
  
//   async init() {
//     this.setupScene()
//     this.setupRenderer()
//     this.setupPostProcessing()
//     this.setupControls()
//     this.setupRaycaster()
//     this.setupEventListeners()
//     this.createPersistentStarfield()
//     await this.loadDefaultTextures()
//     this.loadPage()
//     this.animate()
//   }
  
//   setupScene() {
//     this.scene = new THREE.Scene()
//     this.scene.background =
//     new THREE.Color(0x000000)
  
//   this.scene.fog 
//     new THREE.FogExp2(
//       0x000000,
//       0.00035
//     )
    
//     this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 5000)
//     this.camera.position.set(0, 20, 80)
//   }
  
//   setupRenderer() {
//     this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
//     this.renderer.setSize(window.innerWidth, window.innerHeight)
//     this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
//     this.renderer.toneMapping = THREE.ACESFilmicToneMapping
//     this.renderer.toneMappingExposure = 1.2
//     document.body.appendChild(this.renderer.domElement)
//   }
  
//   setupPostProcessing() {
//     this.composer = new EffectComposer(this.renderer)
//     const renderPass = new RenderPass(this.scene, this.camera)
//     this.composer.addPass(renderPass)
    
//     // Bloom pass - objects need to be on layer BLOOM_LAYER for bloom effect
//     this.bloomPass = new UnrealBloomPass(
//       new THREE.Vector2(window.innerWidth, window.innerHeight),
//       1.5, // strength
//       0.8, // radius
//       0.1  // threshold
//     )
//     this.composer.addPass(this.bloomPass)
//   }
  
//   setupControls() {
//     this.controls = new OrbitControls(this.camera, this.renderer.domElement)
//     this.controls.enableDamping = true
//     this.controls.dampingFactor = 0.05
//     this.controls.enablePan = true
//     this.controls.enableZoom = true
//     this.controls.zoomSpeed = 1.2
//     this.controls.rotateSpeed = 0.8
    
//     this.cinematicController = new CinematicCameraController(this.camera, this.controls)
//   }
  
//   setupRaycaster() {
//     this.raycaster = new THREE.Raycaster()
//     this.mouse = new THREE.Vector2()
    
//     window.addEventListener('click', (event) => this.onCanvasClick(event))
//   }
  
//   setupEventListeners() {
//     window.addEventListener('resize', () => this.onResize())
//     window.addEventListener('hashchange', () => this.loadPage())
    
//     // Create navbar
//     const nav = document.createElement('div')
//     nav.innerHTML = `
//       <a href="#home">Home</a>
//       <a href="#solar">Solar System</a>
//       <a href="#galaxy">Galaxy</a>
//       <a href="#earth">Earth</a>
//     `
//     nav.className = 'navbar'
//     document.body.appendChild(nav)
//   }
  
//   async loadDefaultTextures() {
//     this.assetManager = new AssetManager()
//     // Preload common textures (using fallbacks since actual textures might not exist)
//     await this.assetManager.loadTexture('earth_diffuse', '/textures/earth_diffuse.jpg', '#2266ff')
//     await this.assetManager.loadTexture('earth_specular', '/textures/earth_specular.jpg', '#4488ff')
//   }
  
//   createPersistentStarfield() {
//     // Single, persistent starfield that never gets destroyed
//     if (this.backgroundStars) return
    
//     const starCount = 8000
//     const geometry = new THREE.BufferGeometry()
//     const positions = new Float32Array(starCount * 3)
//     const colors = new Float32Array(starCount * 3)
//     const radius = 1500
    
//     for (let i = 0; i < starCount; i++) {
//       const r = radius * Math.cbrt(Math.random())
//       const theta = Math.random() * Math.PI * 2
//       const phi = Math.acos(2 * Math.random() - 1)
      
//       positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
//       positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
//       positions[i * 3 + 2] = r * Math.cos(phi)
      
//       // Random star colors (white with slight blue/red tint)
//       const colorVal = 0.8 + Math.random() * 0.5
//       colors[i * 3] = colorVal * (Math.random() > 0.9 ? 0.7 : 1)
//       colors[i * 3 + 1] = colorVal * (Math.random() > 0.95 ? 0.6 : 1)
//       colors[i * 3 + 2] = colorVal
//     }
    
//     geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
//     geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    
//     const material = new THREE.PointsMaterial({ 
//       size: 0.8, 
//       vertexColors: true,
//       transparent: true,
//       opacity: 0.9
//     })
    
//     this.backgroundStars = new THREE.Points(geometry, material)
//     this.scene.add(this.backgroundStars)
//   }
  
//   createAtmosphereMesh(radius, color, intensity = 0.8, falloff = 2.5) {
//     const geometry = new THREE.SphereGeometry(radius + 0.05, 64, 64)
//     const material = new THREE.ShaderMaterial({
//       uniforms: {
//         uGlowColor: { value: new THREE.Color(color) },
//         uIntensity: { value: intensity },
//         uFalloff: { value: falloff }
//       },
//       vertexShader: atmosphereVertexShader,
//       fragmentShader: atmosphereFragmentShader,
//       transparent: true,
//       side: THREE.BackSide,
//       blending: THREE.AdditiveBlending
//     })
//     return new THREE.Mesh(geometry, material)
//   }
  
//   clearScene() {
//     // Properly dispose all tracked objects
//     this.sceneObjects.forEach(obj => {
//       if (obj.parent) obj.parent.remove(obj)
//       if (obj.geometry) obj.geometry.dispose()
//       if (obj.material) {
//         if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
//         else obj.material.dispose()
//       }
//     })
    
//     this.lights.forEach(light => {
//       if (light.parent) light.parent.remove(light)
//     })
    
//     this.sceneObjects.clear()
//     this.lights.clear()
//     this.planets = []
//     this.sun = null
    
//     // Keep ambient light and background stars
//     if (this.ambientLight) this.scene.remove(this.ambientLight)
//     this.ambientLight = new THREE.AmbientLight(0xffffff, 0.15)
//     this.scene.add(this.ambientLight)
//   }
  
//   async loadPage() {
//     const hash = window.location.hash || '#home'
//     this.currentPage = hash.substring(1)
//     this.clearScene()
    
//     // Reset camera target animation
//     if (this.cinematicController) {
//       this.cinematicController.followTarget = null
//     }
    
//     switch (hash) {
//       case '#solar':
//         await this.createSolarSystem()
//         break
//       case '#galaxy':
//         this.createGalaxy()
//         break
//       case '#earth':
//         await this.createEarth()
//         break
//       default:
//         this.createStarfield()
//     }
    
//     this.controls.target.set(0, 0, 0)
//     this.controls.update()
//   }
  
//   createStarfield() {
//     this.camera.position.set(0, 20, 80)
//     // Starfield is persistent, just ensure it's visible
//     if (this.backgroundStars) this.backgroundStars.visible = true
//   }
  
//   async createSolarSystem() {
//     this.camera.position.set(0, 60, 180)
//     this.backgroundStars.visible = true
    
//     // SUN - with selective bloom (layer 1)
//     const sunGeometry = new THREE.SphereGeometry(14, 128, 128)
//     const sunMaterial = new THREE.MeshStandardMaterial({
//       color: 0xffaa44,
//       emissive: 0xff4400,
//       emissiveIntensity: 4.5,
//       metalness: 0.9,
//       roughness: 0.3
//     })
//     this.sun = new THREE.Mesh(sunGeometry, sunMaterial)
//     this.sun.layers.enable(BLOOM_LAYER) // Enable bloom for sun only
//     this.scene.add(this.sun)
//     this.sceneObjects.add(this.sun)
    
//     // Sun atmosphere glow
//     const sunAtmosphere = this.createAtmosphereMesh(14, '#ff8844', 1.2, 3.0)
//     this.sun.add(sunAtmosphere)
//     this.sceneObjects.add(sunAtmosphere)
    
// // ======================================================
// // REALISTIC LIGHTING
// // ======================================================

// // Main sunlight
// const sunLight = new THREE.DirectionalLight(
//   0xffffff,
//   1.4
// )

// sunLight.position.set(
//   8,
//   3,
//   10
// )

// this.scene.add(sunLight)
// this.lights.add(sunLight)

// // Soft blue bounce light
// const fillLight = new THREE.DirectionalLight(
//   0x223344,
//   0.12
// )

// fillLight.position.set(
//   -5,
//   1,
//   -5
// )

// this.scene.add(fillLight)
// this.lights.add(fillLight)

// // Very low ambient light
// const ambientLight = new THREE.AmbientLight(
//   0x334455,
//   0.05
// )

// this.scene.add(ambientLight)
// this.lights.add(ambientLight)
    
//     const planetsData = [
//       { name: 'Mercury', radius: 1.2, distance: 24, speed: 0.022, color: 0xc0c0c0, emissive: 0x222222 },
//       { name: 'Venus', radius: 2.0, distance: 36, speed: 0.016, color: 0xffcc88, emissive: 0x442200 },
//       { name: 'Earth', radius: 2.5, distance: 52, speed: 0.012, color: 0x3399ff, emissive: 0x001133 },
//       { name: 'Mars', radius: 1.9, distance: 70, speed: 0.009, color: 0xff5533, emissive: 0x331100 },
//       { name: 'Jupiter', radius: 7.5, distance: 98, speed: 0.005, color: 0xd2b48c, emissive: 0x331c0a },
//       { name: 'Saturn', radius: 6.5, distance: 132, speed: 0.0038, color: 0xf0e68c, emissive: 0x332200 },
//       { name: 'Uranus', radius: 4.5, distance: 168, speed: 0.0028, color: 0x66ccff, emissive: 0x003344 },
//       { name: 'Neptune', radius: 4.5, distance: 204, speed: 0.0022, color: 0x3355ff, emissive: 0x001133 }
//     ]
    
//     for (const data of planetsData) {
//       const pivot = new THREE.Object3D()
//       this.scene.add(pivot)
//       this.sceneObjects.add(pivot)
      
//       const geometry = new THREE.SphereGeometry(data.radius, 64, 64)
//       const material =
//       new THREE.MeshStandardMaterial({
    
//         map: earthMap,
    
//         normalMap: earthNormal,
    
//         normalScale:
//           new THREE.Vector2(0.55, 0.55),
    
//         roughnessMap:
//           earthSpecular,
    
//         metalnessMap:
//           earthSpecular,
    
//         roughness: 1.0,
    
//         metalness: 0.08,
    
//         color: 0xe8f2ff
//       })
//       const planet = new THREE.Mesh(geometry, material)
//       planet.position.x = data.distance
//       pivot.add(planet)
//       this.sceneObjects.add(planet)
      
//       // Add subtle atmosphere for Earth
//       let atmosphere = null
//       if (data.name === 'Earth') {
//         atmosphere = this.createAtmosphereMesh(data.radius, '#4488ff', 0.6, 2.2)
//         planet.add(atmosphere)
//         this.sceneObjects.add(atmosphere)
//       }
      
//       // Saturn's rings
//       let rings = null
//       if (data.name === 'Saturn') {
//         const ringGeometry = new THREE.RingGeometry(data.radius + 2.5, data.radius + 7, 128)
//         const ringMaterial = new THREE.MeshStandardMaterial({
//           color: 0xc8b282,
//           side: THREE.DoubleSide,
//           transparent: true,
//           opacity: 0.7,
//           emissive: 0x331c0a,
//           emissiveIntensity: 0.2
//         })
//         rings = new THREE.Mesh(ringGeometry, ringMaterial)
//         rings.rotation.x = Math.PI / 2 + 0.3
//         planet.add(rings)
//         this.sceneObjects.add(rings)
//       }
      
//       // Orbit ring
//       const orbitGeometry = new THREE.RingGeometry(data.distance - 0.15, data.distance + 0.15, 256)
//       const orbitMaterial = new THREE.MeshBasicMaterial({
//         color: 0x88aaff,
//         side: THREE.DoubleSide,
//         transparent: true,
//         opacity: 0.12
//       })
//       const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial)
//       orbitRing.rotation.x = Math.PI / 2
//       this.scene.add(orbitRing)
//       this.sceneObjects.add(orbitRing)
      
//       // Moon for Earth
//       let moonPivot = null
//       let moon = null
//       if (data.name === 'Earth') {
//         moonPivot = new THREE.Object3D()
//         planet.add(moonPivot)
//         this.sceneObjects.add(moonPivot)
        
//         const moonGeometry = new THREE.SphereGeometry(0.75, 32, 32)
//         const moonMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.8 })
//         moon = new THREE.Mesh(moonGeometry, moonMaterial)
//         moon.position.x = 5
//         moonPivot.add(moon)
//         this.sceneObjects.add(moon)
//       }
      
//       this.planets.push({
//         name: data.name,
//         pivot,
//         mesh: planet,
//         orbitSpeed: data.speed,
//         rotationSpeed: 0.008,
//         distance: data.distance,
//         moonPivot,
//         moon,
//         moonOrbitSpeed: 0.045,
//         atmosphere,
//         rings
//       })
//     }
//   }
  
//   createGalaxy() {
//     this.camera.position.set(0, 30, 140)
//     this.backgroundStars.visible = true
    
//     const particleCount = 25000
//     const geometry = new THREE.BufferGeometry()
//     const positions = new Float32Array(particleCount * 3)
//     const colors = new Float32Array(particleCount * 3)
    
//     for (let i = 0; i < particleCount; i++) {
//       const radius = Math.pow(Math.random(), 1.5) * 85
//       const angle = Math.random() * Math.PI * 2
//       const armOffset = Math.sin(angle * 5) * 8 * (radius / 85)
//       const spiralAngle = angle + Math.sin(angle * 8) * 0.5
      
//       const x = Math.cos(spiralAngle) * (radius + armOffset)
//       const z = Math.sin(spiralAngle) * (radius + armOffset)
//       const y = Math.sin(angle * 4) * 4 * (1 - radius / 85) + (Math.random() - 0.5) * 1.5
      
//       positions[i * 3] = x
//       positions[i * 3 + 1] = y
//       positions[i * 3 + 2] = z
      
//       // Color based on position and radius
//       const isCore = radius < 15
//       const r = isCore ? 1.0 : 0.6 + Math.random() * 0.4
//       const g = isCore ? 0.8 : 0.4 + Math.random() * 0.5
//       const b = isCore ? 0.6 : 0.3 + Math.random() * 0.7
      
//       colors[i * 3] = r
//       colors[i * 3 + 1] = g
//       colors[i * 3 + 2] = b
//     }
    
//     geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
//     geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    
//     const material = new THREE.PointsMaterial({ size: 0.35, vertexColors: true, blending: THREE.AdditiveBlending })
//     const galaxy = new THREE.Points(geometry, material)
//     this.scene.add(galaxy)
//     this.sceneObjects.add(galaxy)
    
//     // Add central glow
//     const coreGlowGeometry = new THREE.SphereGeometry(6, 32, 32)
//     const coreGlowMaterial = new THREE.MeshBasicMaterial({ color: 0xffaa66, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending })
//     const coreGlow = new THREE.Mesh(coreGlowGeometry, coreGlowMaterial)
//     galaxy.add(coreGlow)
//     this.sceneObjects.add(coreGlow)
//   }
  
//   async createEarth() {

//     // ======================================================
//     // CAMERA
//     // ======================================================
  
//     this.camera.position.set(0, 0, 10)
  
//     this.controls.target.set(0, 0, 0)
  
//     this.controls.update()
  
//     this.backgroundStars.visible = true
  
//     // ======================================================
//     // REMOVE STRONG WHITE BLOOM
//     // ======================================================
  
//     this.bloomPass.strength = 0.08
//     this.bloomPass.radius = 0.08
//     this.bloomPass.threshold = 0.92
  
//     // ======================================================
//     // TEXTURES
//     // ======================================================
  
//     const textureLoader = new THREE.TextureLoader()
  
//     const [
//       earthMap,
//       earthSpecular,
//       earthNormal,
//       cloudMap
//     ] = await Promise.all([
  
//       textureLoader.loadAsync(
//         'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
//       ),
  
//       textureLoader.loadAsync(
//         'https://threejs.org/examples/textures/planets/earth_specular_2048.jpg'
//       ),
  
//       textureLoader.loadAsync(
//         'https://threejs.org/examples/textures/planets/earth_normal_2048.jpg'
//       ),
  
//       textureLoader.loadAsync(
//         'https://threejs.org/examples/textures/planets/earth_clouds_1024.png'
//       )
//     ])
  
//     ;[
//       earthMap,
//       earthSpecular,
//       earthNormal,
//       cloudMap
//     ].forEach((tex) => {
  
//       tex.colorSpace = THREE.SRGBColorSpace
  
//       tex.anisotropy =
//         this.renderer.capabilities.getMaxAnisotropy()
  
//       tex.minFilter =
//         THREE.LinearMipmapLinearFilter
//     })
  
//     // ======================================================
//     // EARTH MATERIAL
//     // ======================================================
  
//     const earthGeometry =
//       new THREE.SphereGeometry(
//         5,
//         256,
//         256
//       )
  
//     const earthMaterial =
//       new THREE.MeshStandardMaterial({
  
//         map: earthMap,
  
//         normalMap: earthNormal,
  
//         normalScale:
//           new THREE.Vector2(0.6, 0.6),
  
//         roughnessMap:
//           earthSpecular,
  
//         metalnessMap:
//           earthSpecular,
  
//         roughness: 1.0,
  
//         metalness: 0.02,
  
//         color: 0xddeeff
//       })
  
//     // Realistic ocean + land response
//     earthMaterial.onBeforeCompile = (
//       shader
//     ) => {
  
//       shader.fragmentShader =
//         shader.fragmentShader.replace(
  
//           '#include <roughnessmap_fragment>',
  
//           `
//           #include <roughnessmap_fragment>
  
//           roughnessFactor =
//             mix(
//               1.0,
//               0.15,
//               texelRoughness.r
//             );
//           `
//         )
//     }
  
//     const earth =
//       new THREE.Mesh(
//         earthGeometry,
//         earthMaterial
//       )
  
//     this.scene.add(earth)
  
//     this.sceneObjects.add(earth)
  
//     // ======================================================
//     // CLOUDS
//     // ======================================================
  
// // ======================================================
// // CLOUDS (REALISTIC THIN CLOUDS)
// // ======================================================

// const cloudGeometry =
//   new THREE.SphereGeometry(
//     5.015,
//     256,
//     256
//   )

// const cloudMaterial =
//   new THREE.MeshStandardMaterial({

//     alphaMap: cloudMap,

//     transparent: true,

//     opacity: 0.18, // LOWER CLOUD VISIBILITY

//     depthWrite: false,

//     color: 0xdfe9f5, // softer cloud color

//     roughness: 1.0
//   })

// // Remove thick white cloud effect
// cloudMaterial.onBeforeCompile = (
//   shader
// ) => {

//   shader.fragmentShader =
//     shader.fragmentShader.replace(

//       'vec4 diffuseColor = vec4( diffuse, opacity );',

//       `
//       float cloudMask =
//         texture2D(
//           alphaMap,
//           vMapUv
//         ).r;

//       // keep only stronger clouds
//       cloudMask =
//         smoothstep(
//           0.45,
//           0.9,
//           cloudMask
//         );

//       vec4 diffuseColor =
//         vec4(
//           diffuse,
//           cloudMask * 0.22
//         );
//       `
//     )
// }

// const clouds =
//   new THREE.Mesh(
//     cloudGeometry,
//     cloudMaterial
//   )

// earth.add(clouds)

// this.sceneObjects.add(clouds)

// this.earthClouds = clouds
  
//     // ======================================================
//     // THIN ATMOSPHERE BORDER
//     // ======================================================
  
//     const atmosphereMaterial =
//       new THREE.ShaderMaterial({
  
//         uniforms: {
  
//           uGlowColor: {
//             value:
//               new THREE.Color(0x3d8bff)
//           },
  
//           uIntensity: {
//             value: 0.22
//           },
  
//           uFalloff: {
//             value: 8.5
//           }
//         },
  
//         vertexShader:
//           atmosphereVertexShader,
  
//         fragmentShader:
//           atmosphereFragmentShader,
  
//         transparent: true,
  
//         side: THREE.BackSide,
  
//         blending:
//           THREE.AdditiveBlending
//       })
  
//     const atmosphere =
//       new THREE.Mesh(
  
//         new THREE.SphereGeometry(
//           5.055,
//           256,
//           256
//         ),
  
//         atmosphereMaterial
//       )
  
//     earth.add(atmosphere)
  
//     this.sceneObjects.add(atmosphere)
  
//     // ======================================================
//     // REALISTIC LIGHTING
//     // ======================================================
  
//     // Main sunlight
//     const sunLight =
//       new THREE.DirectionalLight(
//         0xffffff,
//         1.2
//       )
  
//     sunLight.position.set(
//       8,
//       2,
//       10
//     )
  
//     this.scene.add(sunLight)
  
//     this.lights.add(sunLight)
  
//     // Soft cool fill
//     const fillLight =
//       new THREE.DirectionalLight(
//         0x223344,
//         0.12
//       )
  
//     fillLight.position.set(
//       -4,
//       1,
//       -3
//     )
  
//     this.scene.add(fillLight)
  
//     this.lights.add(fillLight)
  
//     // Very low ambient
//     const ambientLight =
//       new THREE.AmbientLight(
//         0x111827,
//         0.04
//       )
  
//     this.scene.add(ambientLight)
  
//     this.lights.add(ambientLight)
  
//     // ======================================================
//     // EARTH ROTATION DATA
//     // ======================================================
  
//     this.planets.push({
  
//       name: 'Earth',
  
//       mesh: earth,
  
//       clouds,
  
//       atmosphere,
  
//       rotationSpeed: 0.0012,
  
//       cloudSpeed: 0.0015
//     })
//   }
  
//   onCanvasClick(event) {
//     if (this.currentPage !== 'solar') return
    
//     const rect = this.renderer.domElement.getBoundingClientRect()
//     this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
//     this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    
//     this.raycaster.setFromCamera(this.mouse, this.camera)
//     const planetMeshes = this.planets.map(p => p.mesh)
//     const intersects = this.raycaster.intersectObjects(planetMeshes)
    
//     if (intersects.length > 0) {
//       const clickedPlanet = intersects[0].object
//       const planetData = this.planets.find(p => p.mesh === clickedPlanet)
//       if (planetData) {
//         const distance = planetData.name === 'Jupiter' ? 45 : 
//                         planetData.name === 'Saturn' ? 40 : 25
//         this.cinematicController.focusOnPlanet(planetData.pivot, distance)
//       }
//     }
//   }
  
//   onResize() {
//     this.camera.aspect = window.innerWidth / window.innerHeight
//     this.camera.updateProjectionMatrix()
//     this.renderer.setSize(window.innerWidth, window.innerHeight)
//     this.composer.setSize(window.innerWidth, window.innerHeight)
//   }
  
//   animate() {
//     requestAnimationFrame(() => this.animate())
//     const delta = this.clock.getDelta()
//     const elapsedTime = performance.now() / 1000
    
//     // Update solar system animations
//     this.planets.forEach(planet => {
//       if (planet.pivot) {
//         planet.pivot.rotation.y += planet.orbitSpeed
//       }
//       if (planet.mesh) {
//         planet.mesh.rotation.y += planet.rotationSpeed
//       }
//       if (planet.moonPivot) {
//         planet.moonPivot.rotation.y += planet.moonOrbitSpeed
//       }
//       if (planet.moon) {
//         planet.moon.rotation.y += 0.01
//       }
//       if (planet.atmosphere) {
//         planet.atmosphere.rotation.y += 0.002
//       }
//       if (planet.rings) {
//         planet.rings.rotation.z += 0.005
//       }
//     })
    
//     // Animate Earth clouds
//     if (this.earthClouds) {
//       this.earthClouds.rotation.y += 0.002
//     }
    
//     // Rotate starfield
//     if (this.backgroundStars) {
//       this.backgroundStars.rotation.y += 0.0002
//       this.backgroundStars.rotation.x += 0.0001
//     }
    
//     // Update cinematic follow
//     if (this.cinematicController) {
//       this.cinematicController.updateFollow()
//     }
    
//     this.controls.update()
//     this.composer.render()
//   }
// }

// // ======================================================
// // BOOTSTRAP APPLICATION
// // ======================================================
// const app = new SpaceExplorerApp()



