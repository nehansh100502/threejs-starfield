import * as THREE from 'three'

import { createNavbar } from '../components/Navbar'

import { HomeScene } from '../scenes/HomeScene'
import { SolarSystemScene } from '../scenes/SolarSystemScene'
import { GalaxyScene } from '../scenes/GalaxyScene'
import { EarthScene } from '../scenes/EarthScene'

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export class App {
  constructor() {
    this.scene = new THREE.Scene()

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    )

    this.camera.position.set(0, 20, 80)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true
    })

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight
    )

    document.body.appendChild(
      this.renderer.domElement
    )

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement
    )

    this.currentScene = null

    createNavbar()

    window.addEventListener(
      'hashchange',
      () => this.loadScene()
    )

    this.loadScene()

    this.animate()
  }

  clearScene() {
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0])
    }
  }

  async loadScene() {
    this.clearScene()

    const hash =
      window.location.hash || '#home'

    switch (hash) {
      case '#solar':
        this.currentScene =
          new SolarSystemScene()
        break

      case '#galaxy':
        this.currentScene =
          new GalaxyScene()
        break

      case '#earth':
        this.currentScene =
          new EarthScene()
        break

      default:
        this.currentScene =
          new HomeScene()
    }

    await this.currentScene.init(
      this.scene,
      this.camera,
      this.renderer
    )
  }

  animate() {
    requestAnimationFrame(() =>
      this.animate()
    )

    if (this.currentScene?.update) {
      this.currentScene.update()
    }

    this.controls.update()

    this.renderer.render(
      this.scene,
      this.camera
    )
  }
}