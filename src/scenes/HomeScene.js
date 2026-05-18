// src/scenes/HomeScene.js

import * as THREE from 'three'

export class HomeScene {
  async init(scene, camera) {
    // Camera position - closer and more dramatic
    camera.position.set(0, 2, 8)
    camera.lookAt(0, 0, 0)

    // Clean, bright lighting setup
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)

    // Main directional light
    const mainLight = new THREE.DirectionalLight(0xffffff, 1)
    mainLight.position.set(5, 10, 7)
    scene.add(mainLight)

    // Fill light from below for rim lighting
    const fillLight = new THREE.PointLight(0xff66cc, 0.4)
    fillLight.position.set(0, -3, 0)
    scene.add(fillLight)

    // Back rim light
    const rimLight = new THREE.PointLight(0x66ccff, 0.5)
    rimLight.position.set(0, 2, -5)
    scene.add(rimLight)

    // Create a group to hold everything
    this.group = new THREE.Group()
    
    // Main centerpiece: Icosahedron with vibrant material
    const geometry = new THREE.IcosahedronGeometry(1.2, 0)
    const material = new THREE.MeshStandardMaterial({
      color: 0xff3366,
      roughness: 0.2,
      metalness: 0.8,
      emissive: 0xff1133,
      emissiveIntensity: 0.3,
      flatShading: false
    })
    
    this.coreMesh = new THREE.Mesh(geometry, material)
    this.coreMesh.castShadow = true
    this.group.add(this.coreMesh)

    // Add a wireframe sphere around it
    const wireframeGeo = new THREE.SphereGeometry(1.6, 16, 16)
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x33ff99,
      wireframe: true,
      transparent: true,
      opacity: 0.3
    })
    this.wireframeSphere = new THREE.Mesh(wireframeGeo, wireframeMat)
    this.group.add(this.wireframeSphere)

    // Add orbiting small spheres (satellites)
    this.satellites = []
    const satColors = [0xff6666, 0x66ff66, 0x6666ff, 0xff66ff, 0x66ffff]
    
    for (let i = 0; i < 6; i++) {
      const satGeo = new THREE.SphereGeometry(0.15, 16, 16)
      const satMat = new THREE.MeshStandardMaterial({ 
        color: satColors[i % satColors.length],
        emissive: 0x333333,
        emissiveIntensity: 0.5,
        metalness: 0.9
      })
      const satellite = new THREE.Mesh(satGeo, satMat)
      satellite.userData = {
        angle: (i / 6) * Math.PI * 2,
        radius: 2.4,
        speed: 0.01,
        yOffset: Math.sin(i) * 1.2
      }
      this.group.add(satellite)
      this.satellites.push(satellite)
    }

    scene.add(this.group)

    // Add a simple, clean floor reflection effect
    const floorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.4, metalness: 0.7, transparent: true, opacity: 0.5 })
    )
    floorPlane.rotation.x = -Math.PI / 2
    floorPlane.position.y = -1.8
    floorPlane.receiveShadow = true
    scene.add(floorPlane)

    // Add subtle grid helper
    const gridHelper = new THREE.GridHelper(15, 20, 0x33ff99, 0x3366ff)
    gridHelper.position.y = -1.7
    gridHelper.material.transparent = true
    gridHelper.material.opacity = 0.3
    scene.add(gridHelper)

    // Add floating particles for atmosphere
    const particleCount = 800
    const particlesGeometry = new THREE.BufferGeometry()
    const particlesPositions = new Float32Array(particleCount * 3)
    const particlesColors = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      // Spread particles in a sphere
      const radius = 5 + Math.random() * 3
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      
      particlesPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      particlesPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.5
      particlesPositions[i * 3 + 2] = radius * Math.cos(phi)
      
      // Color based on position
      particlesColors[i * 3] = Math.random() * 0.5 + 0.5
      particlesColors[i * 3 + 1] = Math.random() * 0.3 + 0.7
      particlesColors[i * 3 + 2] = Math.random() * 0.8 + 0.2
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlesPositions, 3))
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(particlesColors, 3))
    
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    })
    
    this.particles = new THREE.Points(particlesGeometry, particlesMaterial)
    scene.add(this.particles)

    // Simple color animation helper
    this.time = 0
  }

  update() {
    this.time += 0.016 // ~60fps increment
    
    // Rotate the main group
    if (this.group) {
      this.group.rotation.y += 0.005
      this.group.rotation.x = Math.sin(this.time * 0.2) * 0.1
      
      // Pulse the core mesh scale
      const pulse = 1 + Math.sin(this.time * 3) * 0.05
      this.coreMesh.scale.set(pulse, pulse, pulse)
      
      // Update satellites orbit
      this.satellites.forEach((sat, index) => {
        const data = sat.userData
        data.angle += data.speed
        const x = Math.cos(data.angle) * data.radius
        const z = Math.sin(data.angle) * data.radius
        sat.position.set(x, Math.sin(data.angle * 2) * data.yOffset, z)
        
        // Rotate satellites
        sat.rotation.x += 0.05
        sat.rotation.y += 0.03
      })
    }
    
    // Rotate particles slowly
    if (this.particles) {
      this.particles.rotation.y += 0.002
      this.particles.rotation.x += 0.001
    }
    
    // Pulse colors slightly (optional effect)
    if (this.coreMesh && this.coreMesh.material) {
      const intensity = 0.3 + Math.sin(this.time * 4) * 0.1
      this.coreMesh.material.emissiveIntensity = intensity
    }
  }
}