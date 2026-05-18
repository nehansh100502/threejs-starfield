// components/Starfield.js

import * as THREE from 'three'

export function createStarfield(scene) {
  const geometry =
    new THREE.BufferGeometry()

  const count = 5000

  const positions =
    new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    positions[i * 3] =
      (Math.random() - 0.5) * 2000

    positions[i * 3 + 1] =
      (Math.random() - 0.5) * 2000

    positions[i * 3 + 2] =
      (Math.random() - 0.5) * 2000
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
      size: 1,
      color: 0xffffff
    })

  const stars =
    new THREE.Points(
      geometry,
      material
    )

  scene.add(stars)

  return stars
}