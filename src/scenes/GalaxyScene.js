import * as THREE from 'three'

export class GalaxyScene {
  async init(scene, camera) {
    this.scene = scene

    camera.position.set(0, 30, 140)

    const geometry =
      new THREE.BufferGeometry()

    const count = 20000

    const positions =
      new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 200

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 50

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 200
    }

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        positions,
        3
      )
    )

    const material =
      new THREE.PointsMaterial({
        size: 0.2,
        color: 0xffffff
      })

    this.galaxy =
      new THREE.Points(
        geometry,
        material
      )

    scene.add(this.galaxy)
  }

  update() {
    this.galaxy.rotation.y += 0.0005
  }
}