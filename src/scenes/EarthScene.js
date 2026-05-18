import * as THREE from 'three'

export class EarthScene {
  async init(scene, camera) {
    camera.position.set(0, 0, 12)

    const loader =
      new THREE.TextureLoader()

    const earthMap =
      await loader.loadAsync(
        'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'
      )

    const geometry =
      new THREE.SphereGeometry(
        5,
        128,
        128
      )

    const material =
      new THREE.MeshStandardMaterial({
        map: earthMap
      })

    this.earth =
      new THREE.Mesh(
        geometry,
        material
      )

    scene.add(this.earth)

    const light =
      new THREE.DirectionalLight(
        0xffffff,
        1.5
      )

    light.position.set(5, 2, 5)

    scene.add(light)
  }

  update() {
    this.earth.rotation.y += 0.0015
  }
}