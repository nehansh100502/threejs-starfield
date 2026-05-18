import * as THREE from 'three'

// ======================================================
// SHADER DEFINITIONS - Atmosphere & Glow Effects
// ======================================================
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_PointSize = 1.0;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const atmosphereFragmentShader = `
  uniform vec3 uGlowColor;
  uniform float uIntensity;
  uniform float uFalloff;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), uFalloff);
    float limb = pow(1.0 - abs(dot(normal, viewDir)), 0.8);
    float alpha = fresnel * uIntensity * (0.7 + limb * 0.3);
    gl_FragColor = vec4(uGlowColor, alpha);
  }
`

// Selective bloom layer
const BLOOM_LAYER = 1

// ======================================================
// SOLAR SYSTEM SCENE (Extracted from SpaceExplorerApp)
// ======================================================
export class SolarSystemScene {
  constructor() {
    this.planets = []
    this.sun = null
    this.scene = null
    this.sceneObjects = new Set()
    this.lights = new Set()
  }

  createAtmosphereMesh(radius, color, intensity = 0.8, falloff = 2.5) {
    const geometry = new THREE.SphereGeometry(radius + 0.05, 64, 64)
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uGlowColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity },
        uFalloff: { value: falloff }
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    })
    return new THREE.Mesh(geometry, material)
  }

  async init(scene, camera, bloomPass = null) {
    this.scene = scene
    this.camera = camera
    this.sceneObjects.clear()
    this.lights.clear()
    this.planets = []

    // Camera position for solar system view
    camera.position.set(0, 60, 180)
    
    // Create the solar system
    this.createSun()
    this.createPlanets()
    this.createLighting()
    this.createOrbitRings()
  }

  createSun() {
    const sunGeometry = new THREE.SphereGeometry(14, 128, 128)
    const sunMaterial = new THREE.MeshStandardMaterial({
      color: 0xffaa44,
      emissive: 0xff4400,
      emissiveIntensity: 4.5,
      metalness: 0.9,
      roughness: 0.3
    })
    
    this.sun = new THREE.Mesh(sunGeometry, sunMaterial)
    this.sun.layers.enable(BLOOM_LAYER)
    this.scene.add(this.sun)
    this.sceneObjects.add(this.sun)
    
    // Sun atmosphere glow
    const sunAtmosphere = this.createAtmosphereMesh(14, '#ff8844', 1.2, 3.0)
    this.sun.add(sunAtmosphere)
    this.sceneObjects.add(sunAtmosphere)
  }

  createLighting() {
    // Main sunlight
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.4)
    sunLight.position.set(8, 3, 10)
    this.scene.add(sunLight)
    this.lights.add(sunLight)
    
    // Fill light
    const fillLight = new THREE.DirectionalLight(0x223344, 0.12)
    fillLight.position.set(-5, 1, -5)
    this.scene.add(fillLight)
    this.lights.add(fillLight)
    
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x334455, 0.05)
    this.scene.add(ambientLight)
    this.lights.add(ambientLight)
  }

  createPlanets() {
    const planetsData = [
      { name: 'Mercury', radius: 1.2, distance: 24, speed: 0.022, color: 0xc0c0c0, emissive: 0x222222 },
      { name: 'Venus', radius: 2.0, distance: 36, speed: 0.016, color: 0xffcc88, emissive: 0x442200 },
      { name: 'Earth', radius: 2.5, distance: 52, speed: 0.012, color: 0x3399ff, emissive: 0x001133 },
      { name: 'Mars', radius: 1.9, distance: 70, speed: 0.009, color: 0xff5533, emissive: 0x331100 },
      { name: 'Jupiter', radius: 7.5, distance: 98, speed: 0.005, color: 0xd2b48c, emissive: 0x331c0a },
      { name: 'Saturn', radius: 6.5, distance: 132, speed: 0.0038, color: 0xf0e68c, emissive: 0x332200 },
      { name: 'Uranus', radius: 4.5, distance: 168, speed: 0.0028, color: 0x66ccff, emissive: 0x003344 },
      { name: 'Neptune', radius: 4.5, distance: 204, speed: 0.0022, color: 0x3355ff, emissive: 0x001133 }
    ]

    for (const data of planetsData) {
      const pivot = new THREE.Object3D()
      this.scene.add(pivot)
      this.sceneObjects.add(pivot)
      
      const geometry = new THREE.SphereGeometry(data.radius, 64, 64)
      const material = new THREE.MeshStandardMaterial({
        color: data.color,
        emissive: data.emissive,
        emissiveIntensity: 0.1,
        metalness: 0.4,
        roughness: 0.6
      })
      const planet = new THREE.Mesh(geometry, material)
      planet.position.x = data.distance
      pivot.add(planet)
      this.sceneObjects.add(planet)
      
      // Atmosphere for Earth
      let atmosphere = null
      if (data.name === 'Earth') {
        atmosphere = this.createAtmosphereMesh(data.radius, '#4488ff', 0.6, 2.2)
        planet.add(atmosphere)
        this.sceneObjects.add(atmosphere)
      }
      
      // Rings for Saturn
      let rings = null
      if (data.name === 'Saturn') {
        const ringGeometry = new THREE.RingGeometry(data.radius + 2.5, data.radius + 7, 128)
        const ringMaterial = new THREE.MeshStandardMaterial({
          color: 0xc8b282,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
          emissive: 0x331c0a,
          emissiveIntensity: 0.2
        })
        rings = new THREE.Mesh(ringGeometry, ringMaterial)
        rings.rotation.x = Math.PI / 2 + 0.3
        planet.add(rings)
        this.sceneObjects.add(rings)
      }
      
      // Moon for Earth
      let moonPivot = null
      let moon = null
      if (data.name === 'Earth') {
        moonPivot = new THREE.Object3D()
        planet.add(moonPivot)
        this.sceneObjects.add(moonPivot)
        
        const moonGeometry = new THREE.SphereGeometry(0.75, 32, 32)
        const moonMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.8 })
        moon = new THREE.Mesh(moonGeometry, moonMaterial)
        moon.position.x = 5
        moonPivot.add(moon)
        this.sceneObjects.add(moon)
      }
      
      this.planets.push({
        name: data.name,
        pivot,
        mesh: planet,
        orbitSpeed: data.speed,
        rotationSpeed: 0.008,
        distance: data.distance,
        moonPivot,
        moon,
        moonOrbitSpeed: 0.045,
        atmosphere,
        rings
      })
    }
  }

  createOrbitRings() {
    const distances = [24, 36, 52, 70, 98, 132, 168, 204]
    
    distances.forEach((distance) => {
      const orbitGeometry = new THREE.RingGeometry(distance - 0.15, distance + 0.15, 256)
      const orbitMaterial = new THREE.MeshBasicMaterial({
        color: 0x88aaff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.12
      })
      const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial)
      orbitRing.rotation.x = Math.PI / 2
      this.scene.add(orbitRing)
      this.sceneObjects.add(orbitRing)
    })
  }

  update() {
    this.planets.forEach((planet) => {
      // Orbit around sun
      if (planet.pivot) {
        planet.pivot.rotation.y += planet.orbitSpeed
      }
      
      // Self rotation
      if (planet.mesh) {
        planet.mesh.rotation.y += planet.rotationSpeed
      }
      
      // Moon orbit
      if (planet.moonPivot) {
        planet.moonPivot.rotation.y += planet.moonOrbitSpeed
      }
      
      // Moon self rotation
      if (planet.moon) {
        planet.moon.rotation.y += 0.01
      }
      
      // Atmosphere rotation
      if (planet.atmosphere) {
        planet.atmosphere.rotation.y += 0.002
      }
      
      // Rings rotation
      if (planet.rings) {
        planet.rings.rotation.z += 0.005
      }
    })
  }

  getPlanet(name) {
    return this.planets.find(planet => planet.name === name)
  }

  getPlanetWorldPosition(name) {
    const planet = this.getPlanet(name)
    if (planet && planet.mesh) {
      const worldPos = new THREE.Vector3()
      planet.mesh.getWorldPosition(worldPos)
      return worldPos
    }
    return null
  }

  dispose() {
    this.sceneObjects.forEach(obj => {
      if (obj.parent) obj.parent.remove(obj)
      if (obj.geometry) obj.geometry.dispose()
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
        else obj.material.dispose()
      }
    })
    
    this.lights.forEach(light => {
      if (light.parent) light.parent.remove(light)
    })
    
    this.sceneObjects.clear()
    this.lights.clear()
    this.planets = []
    this.sun = null
  }
}

// import * as THREE from 'three'

// // Shader for atmospheric glow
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
//     float limb = pow(1.0 - abs(dot(normal, viewDir)), 0.8);
//     float alpha = fresnel * uIntensity * (0.7 + limb * 0.3);
//     gl_FragColor = vec4(uGlowColor, alpha);
//   }
// `

// export class SolarSystemScene {
//   constructor() {
//     this.planets = []
//     this.sun = null
//     this.asteroidBelt = null
//   }

//   async init(scene, camera, bloomLayer = 1) {
//     this.scene = scene
//     this.camera = camera
//     this.bloomLayer = bloomLayer

//     // Position camera for full solar system view
//     camera.position.set(0, 40, 220)
//     camera.lookAt(0, 0, 0)

//     // Create the Sun
//     this.createSun()
    
//     // Create all planets
//     this.createPlanets()
    
//     // Add realistic lighting
//     this.createLighting()
    
//     // Add orbit rings
//     this.createOrbitRings()
    
//     // Optional: Add asteroid belt between Mars and Jupiter
//     this.createAsteroidBelt()
//   }

//   createSun() {
//     const sunGeometry = new THREE.SphereGeometry(14, 128, 128)
//     const sunMaterial = new THREE.MeshStandardMaterial({
//       color: 0xffaa55,
//       emissive: 0xff4400,
//       emissiveIntensity: 3.5,
//       metalness: 0.9,
//       roughness: 0.3
//     })
    
//     this.sun = new THREE.Mesh(sunGeometry, sunMaterial)
//     this.sun.layers.enable(this.bloomLayer) // Enable bloom for sun
//     this.scene.add(this.sun)
    
//     // Add sun atmosphere glow
//     const atmosphereMaterial = new THREE.ShaderMaterial({
//       uniforms: {
//         uGlowColor: { value: new THREE.Color(0xff8844) },
//         uIntensity: { value: 0.8 },
//         uFalloff: { value: 3.0 }
//       },
//       vertexShader: atmosphereVertexShader,
//       fragmentShader: atmosphereFragmentShader,
//       transparent: true,
//       side: THREE.BackSide,
//       blending: THREE.AdditiveBlending
//     })
    
//     const sunAtmosphere = new THREE.Mesh(new THREE.SphereGeometry(14.2, 64, 64), atmosphereMaterial)
//     this.sun.add(sunAtmosphere)
//   }

//   createLighting() {
//     // Main sunlight
//     const sunLight = new THREE.DirectionalLight(0xffeedd, 1.5)
//     sunLight.position.set(10, 15, 8)
//     sunLight.castShadow = true
//     sunLight.shadow.mapSize.width = 1024
//     sunLight.shadow.mapSize.height = 1024
//     this.scene.add(sunLight)
    
//     // Fill light from below
//     const fillLight = new THREE.PointLight(0x4466aa, 0.3)
//     fillLight.position.set(0, -20, 0)
//     this.scene.add(fillLight)
    
//     // Ambient light
//     const ambientLight = new THREE.AmbientLight(0x222222, 0.3)
//     this.scene.add(ambientLight)
    
//     // Back rim light
//     const rimLight = new THREE.PointLight(0xffaa66, 0.4)
//     rimLight.position.set(-5, 10, -15)
//     this.scene.add(rimLight)
//   }

//   createPlanets() {
//     const planetsData = [
//       { 
//         name: 'Mercury', 
//         radius: 0.8, 
//         distance: 28, 
//         speed: 0.025, 
//         rotationSpeed: 0.008,
//         color: 0xc0c0c0,
//         emissive: 0x222222,
//         roughness: 0.7,
//         metalness: 0.3
//       },
//       { 
//         name: 'Venus', 
//         radius: 1.2, 
//         distance: 40, 
//         speed: 0.018, 
//         rotationSpeed: 0.006,
//         color: 0xffcc88,
//         emissive: 0x442200,
//         roughness: 0.6,
//         metalness: 0.2
//       },
//       { 
//         name: 'Earth', 
//         radius: 1.3, 
//         distance: 55, 
//         speed: 0.015, 
//         rotationSpeed: 0.01,
//         color: 0x3399ff,
//         emissive: 0x001133,
//         roughness: 0.5,
//         metalness: 0.4,
//         hasAtmosphere: true
//       },
//       { 
//         name: 'Mars', 
//         radius: 1.1, 
//         distance: 72, 
//         speed: 0.012, 
//         rotationSpeed: 0.009,
//         color: 0xff6633,
//         emissive: 0x331100,
//         roughness: 0.8,
//         metalness: 0.2
//       },
//       { 
//         name: 'Jupiter', 
//         radius: 3.2, 
//         distance: 100, 
//         speed: 0.007, 
//         rotationSpeed: 0.015,
//         color: 0xd2b48c,
//         emissive: 0x331c0a,
//         roughness: 0.5,
//         metalness: 0.3
//       },
//       { 
//         name: 'Saturn', 
//         radius: 2.8, 
//         distance: 135, 
//         speed: 0.0055, 
//         rotationSpeed: 0.012,
//         color: 0xf0e68c,
//         emissive: 0x332200,
//         roughness: 0.6,
//         metalness: 0.25,
//         hasRings: true
//       },
//       { 
//         name: 'Uranus', 
//         radius: 2.0, 
//         distance: 170, 
//         speed: 0.004, 
//         rotationSpeed: 0.01,
//         color: 0x66ccff,
//         emissive: 0x003344,
//         roughness: 0.4,
//         metalness: 0.35
//       },
//       { 
//         name: 'Neptune', 
//         radius: 2.0, 
//         distance: 210, 
//         speed: 0.003, 
//         rotationSpeed: 0.01,
//         color: 0x3355ff,
//         emissive: 0x001133,
//         roughness: 0.4,
//         metalness: 0.35
//       }
//     ]

//     planetsData.forEach((data) => {
//       const pivot = new THREE.Object3D()
//       this.scene.add(pivot)
      
//       // Create planet material
//       const material = new THREE.MeshStandardMaterial({
//         color: data.color,
//         emissive: data.emissive,
//         emissiveIntensity: 0.08,
//         metalness: data.metalness,
//         roughness: data.roughness
//       })
      
//       const planet = new THREE.Mesh(
//         new THREE.SphereGeometry(data.radius, 128, 128),
//         material
//       )
//       planet.position.x = data.distance
//       pivot.add(planet)
      
//       // Add atmosphere for Earth
//       let atmosphere = null
//       if (data.hasAtmosphere) {
//         const atmosphereMaterial = new THREE.ShaderMaterial({
//           uniforms: {
//             uGlowColor: { value: new THREE.Color(0x4488ff) },
//             uIntensity: { value: 0.35 },
//             uFalloff: { value: 2.5 }
//           },
//           vertexShader: atmosphereVertexShader,
//           fragmentShader: atmosphereFragmentShader,
//           transparent: true,
//           side: THREE.BackSide,
//           blending: THREE.AdditiveBlending
//         })
//         atmosphere = new THREE.Mesh(new THREE.SphereGeometry(data.radius + 0.08, 64, 64), atmosphereMaterial)
//         planet.add(atmosphere)
//       }
      
//       // Add rings for Saturn
//       let rings = null
//       if (data.hasRings) {
//         const ringGeometry = new THREE.RingGeometry(data.radius + 1.2, data.radius + 2.8, 128)
//         const ringMaterial = new THREE.MeshStandardMaterial({
//           color: 0xc8b282,
//           side: THREE.DoubleSide,
//           transparent: true,
//           opacity: 0.7,
//           emissive: 0x331c0a,
//           emissiveIntensity: 0.15
//         })
//         rings = new THREE.Mesh(ringGeometry, ringMaterial)
//         rings.rotation.x = Math.PI / 2 + 0.2
//         planet.add(rings)
//       }
      
//       this.planets.push({
//         name: data.name,
//         pivot,
//         mesh: planet,
//         orbitSpeed: data.speed,
//         rotationSpeed: data.rotationSpeed,
//         distance: data.distance,
//         atmosphere,
//         rings
//       })
//     })
//   }

//   createOrbitRings() {
//     const distances = [28, 40, 55, 72, 100, 135, 170, 210]
    
//     distances.forEach((distance) => {
//       const orbitGeometry = new THREE.RingGeometry(distance - 0.15, distance + 0.15, 256)
//       const orbitMaterial = new THREE.MeshBasicMaterial({
//         color: 0x88aaff,
//         side: THREE.DoubleSide,
//         transparent: true,
//         opacity: 0.15
//       })
//       const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial)
//       orbitRing.rotation.x = Math.PI / 2
//       this.scene.add(orbitRing)
//     })
//   }

//   createAsteroidBelt() {
//     const asteroidCount = 5000
//     const geometry = new THREE.BufferGeometry()
//     const positions = new Float32Array(asteroidCount * 3)
    
//     for (let i = 0; i < asteroidCount; i++) {
//       const radius = 82 + (Math.random() - 0.5) * 8
//       const angle = Math.random() * Math.PI * 2
//       const y = (Math.random() - 0.5) * 2.5
      
//       positions[i * 3] = Math.cos(angle) * radius
//       positions[i * 3 + 1] = y
//       positions[i * 3 + 2] = Math.sin(angle) * radius
//     }
    
//     geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    
//     const material = new THREE.PointsMaterial({
//       color: 0xaa9977,
//       size: 0.08
//     })
    
//     this.asteroidBelt = new THREE.Points(geometry, material)
//     this.scene.add(this.asteroidBelt)
//   }

//   update() {
//     this.planets.forEach((planet) => {
//       // Orbit around sun
//       planet.pivot.rotation.y += planet.orbitSpeed
      
//       // Self rotation
//       planet.mesh.rotation.y += planet.rotationSpeed
      
//       // Rotate atmosphere
//       if (planet.atmosphere) {
//         planet.atmosphere.rotation.y += 0.001
//       }
      
//       // Rotate rings
//       if (planet.rings) {
//         planet.rings.rotation.z += 0.003
//       }
//     })
    
//     // Rotate asteroid belt slowly
//     if (this.asteroidBelt) {
//       this.asteroidBelt.rotation.y += 0.001
//     }
//   }

//   // Helper method to get planet by name
//   getPlanet(name) {
//     return this.planets.find(planet => planet.name === name)
//   }

//   // Helper method to focus camera on a planet (for external use)
//   getPlanetPosition(name) {
//     const planet = this.getPlanet(name)
//     if (planet && planet.pivot) {
//       // Calculate world position of the planet
//       const worldPos = new THREE.Vector3()
//       planet.mesh.getWorldPosition(worldPos)
//       return worldPos
//     }
//     return null
//   }
// }
