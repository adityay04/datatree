import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { buildCareerTree } from '../lib/tree.js'

function CareerTree({ roles, selectedRoleId, onSelectRole }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const labelsRef = useRef(null)
  const nodesRef = useRef([])
  const selectedRoleIdRef = useRef(selectedRoleId)
  const onSelectRoleRef = useRef(onSelectRole)
  const focusedBranchRef = useRef(null)
  const autoRotateRef = useRef(true)
  const cameraDistanceRef = useRef(19)
  const [focusedBranch, setFocusedBranch] = useState(null)
  const [autoRotate, setAutoRotate] = useState(
    () => !(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  )
  const branches = useMemo(() => buildCareerTree(roles), [roles])

  useEffect(() => {
    selectedRoleIdRef.current = selectedRoleId
    onSelectRoleRef.current = onSelectRole
    focusedBranchRef.current = focusedBranch
    autoRotateRef.current = autoRotate
  }, [autoRotate, focusedBranch, onSelectRole, selectedRoleId])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => {
      if (event.matches) setAutoRotate(false)
    }
    mediaQuery.addEventListener('change', onChange)
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const labels = labelsRef.current
    const toolbar = stage?.querySelector('.career-tree-toolbar')
    if (!stage || !canvas || !labels) return undefined

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100)
    const group = new THREE.Group()
    scene.add(group)

    const nodes = []
    const rootPosition = new THREE.Vector3(0, 3.8, 0)

    const addNode = ({ id, kind, position, label, color, role, branchId, radius, parent }) => {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 24, 24),
        new THREE.MeshBasicMaterial({ color, transparent: true }),
      )
      sphere.position.copy(position)
      group.add(sphere)

      if (parent) {
        const midpoint = parent.position.clone().lerp(position, 0.5)
        midpoint.y = parent.position.y * 0.55 + position.y * 0.45
        const curve = new THREE.QuadraticBezierCurve3(parent.position, midpoint, position)
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.42 }),
        )
        group.add(line)
      }

      const element = document.createElement('button')
      element.type = 'button'
      element.className = `tree-node-label tree-node-${kind}`
      element.textContent = label
      element.style.setProperty('--node-color', color)
      element.setAttribute('aria-label', role ? `Explore ${role.title}` : label)
      if (kind !== 'root') element.setAttribute('aria-pressed', 'false')
      element.addEventListener('click', () => {
        if (kind === 'root') {
          setFocusedBranch(null)
          return
        }
        if (kind === 'branch') {
          setFocusedBranch((current) => (current === branchId ? null : branchId))
          const firstRole = branches.find((branch) => branch.id === branchId)?.roles[0]
          if (firstRole) onSelectRoleRef.current(firstRole.id)
          return
        }
        setFocusedBranch(branchId)
        onSelectRoleRef.current(role.id)
      })
      labels.appendChild(element)

      const node = { id, kind, position, color, role, branchId, sphere, element }
      nodes.push(node)
      return node
    }

    const root = addNode({
      id: 'root',
      kind: 'root',
      position: rootPosition,
      label: 'CS Careers',
      color: '#242a24',
      radius: 0.48,
    })

    branches.forEach((branch, branchIndex) => {
      const angle = -Math.PI / 2 + branchIndex * ((Math.PI * 2) / branches.length)
      const branchPosition = new THREE.Vector3(Math.cos(angle) * 3.6, 0.55, Math.sin(angle) * 3.6)
      addNode({
        id: branch.id,
        kind: 'branch',
        position: branchPosition,
        label: branch.name,
        color: branch.color,
        branchId: branch.id,
        radius: 0.36,
        parent: root,
      })

      const branchRoles = branch.roles
      branchRoles.forEach((role, roleIndex) => {
        const spread = 0.9
        const roleAngle =
          angle + (roleIndex - (branchRoles.length - 1) / 2) * (spread / Math.max(1, branchRoles.length))
        const rolePosition = new THREE.Vector3(
          Math.cos(roleAngle) * 7.25,
          -2.7 + (roleIndex % 2) * 0.7,
          Math.sin(roleAngle) * 7.25,
        )
        addNode({
          id: role.id,
          kind: 'role',
          position: rolePosition,
          label: role.title,
          color: branch.color,
          role,
          branchId: branch.id,
          radius: 0.23,
          parent: { position: branchPosition },
        })
      })
    })

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(stage)
    resize()
    camera.position.set(0, 0, 19)
    camera.lookAt(0, 0.5, 0)

    let rotationX = 0.23
    let rotationY = 0
    let dragging = false
    let pointerOverStage = false
    let previousX = 0
    let previousY = 0

    const onPointerDown = (event) => {
      dragging = true
      previousX = event.clientX
      previousY = event.clientY
      canvas.setPointerCapture(event.pointerId)
    }
    const onPointerMove = (event) => {
      if (!dragging) return
      const deltaX = event.clientX - previousX
      const deltaY = event.clientY - previousY
      previousX = event.clientX
      previousY = event.clientY
      rotationY += deltaX * 0.008
      rotationX = Math.max(-0.9, Math.min(0.9, rotationX + deltaY * 0.006))
    }
    const onPointerUp = () => { dragging = false }
    const onStageEnter = () => { pointerOverStage = true }
    const onStageLeave = () => { pointerOverStage = false }
    const onWheel = (event) => {
      event.preventDefault()
      cameraDistanceRef.current = Math.max(
        10,
        Math.min(32, cameraDistanceRef.current + event.deltaY * 0.018),
      )
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    stage.addEventListener('pointerenter', onStageEnter)
    stage.addEventListener('pointerleave', onStageLeave)
    stage.addEventListener('wheel', onWheel, { passive: false })

    const projected = new THREE.Vector3()
    let frameId
    const animate = () => {
      if (autoRotateRef.current && !dragging && !pointerOverStage) rotationY += 0.0035
      group.rotation.set(rotationX, rotationY, 0)
      camera.position.set(0, 0, cameraDistanceRef.current)
      camera.lookAt(0, 0.5, 0)
      group.updateMatrixWorld()
      renderer.render(scene, camera)

      const bounds = stage.getBoundingClientRect()
      const toolbarBottom = toolbar
        ? toolbar.getBoundingClientRect().bottom - bounds.top
        : 145
      const visibleNodes = []
      nodes.forEach((node) => {
        projected.copy(node.position).applyMatrix4(group.matrixWorld).project(camera)
        const visible =
          projected.z >= -1 &&
          projected.z <= 1 &&
          Math.abs(projected.x) < 1.25 &&
          Math.abs(projected.y) < 1.25
        node.element.style.display = visible ? '' : 'none'
        if (!visible) return

        const depthScale = Math.max(0.75, Math.min(1.16, 1 + projected.z * 0.12))
        visibleNodes.push({
          node,
          x: (projected.x * 0.5 + 0.5) * bounds.width,
          y: (-projected.y * 0.5 + 0.5) * bounds.height,
          z: projected.z,
          depthScale,
        })
      })

      const placedLabels = []
      visibleNodes.forEach(({ node, x, y, z, depthScale }) => {
        const width = node.element.offsetWidth
        const height = node.element.offsetHeight
        const offsets = [[0, 0]]
        for (let ring = 1; ring <= 4; ring += 1) {
          const vertical = ring * (height + 8)
          const horizontal = ring * (width + 10)
          offsets.push(
            [0, -vertical],
            [0, vertical],
            [-horizontal, 0],
            [horizontal, 0],
            [-horizontal, -vertical],
            [horizontal, vertical],
          )
        }

        let labelX = x
        let labelY = y
        for (const [offsetX, offsetY] of offsets) {
          const candidateX = Math.max(width / 2 + 8, Math.min(bounds.width - width / 2 - 8, x + offsetX))
          const candidateY = Math.max(
            height / 2 + toolbarBottom + 16,
            Math.min(bounds.height - height / 2 - 28, y + offsetY),
          )
          const collides = placedLabels.some((placed) =>
            Math.abs(candidateX - placed.x) < (width + placed.width) / 2 + 5 &&
            Math.abs(candidateY - placed.y) < (height + placed.height) / 2 + 5,
          )
          labelX = candidateX
          labelY = candidateY
          if (!collides) break
        }
        placedLabels.push({ x: labelX, y: labelY, width, height })
        node.element.style.transform =
          `translate(-50%, -50%) translate(${labelX}px, ${labelY}px) scale(${depthScale})`
        node.element.style.zIndex = String(Math.round((1 - z) * 100))

        const isSelected = node.id === selectedRoleIdRef.current
        const isDimmed = focusedBranchRef.current && node.branchId !== focusedBranchRef.current
        node.element.classList.toggle('is-selected', isSelected)
        node.element.classList.toggle('is-dimmed', Boolean(isDimmed))
        if (node.kind !== 'root') {
          const pressed = String(
            node.kind === 'role' ? isSelected : node.branchId === focusedBranchRef.current,
          )
          if (node.element.getAttribute('aria-pressed') !== pressed) {
            node.element.setAttribute('aria-pressed', pressed)
          }
        }
        node.sphere.material.opacity = isDimmed ? 0.18 : 1
      })

      frameId = requestAnimationFrame(animate)
    }
    frameId = requestAnimationFrame(animate)
    nodesRef.current = nodes

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      stage.removeEventListener('pointerenter', onStageEnter)
      stage.removeEventListener('pointerleave', onStageLeave)
      stage.removeEventListener('wheel', onWheel)
      nodes.forEach((node) => {
        node.sphere.geometry.dispose()
        node.sphere.material.dispose()
        node.element.remove()
      })
      group.traverse((object) => {
        if (object instanceof THREE.Line) {
          object.geometry.dispose()
          object.material.dispose()
        }
      })
      renderer.dispose()
      nodesRef.current = []
    }
  }, [branches])

  useEffect(() => {
    nodesRef.current.forEach((node) => {
      const isSelected = node.id === selectedRoleId
      const isDimmed = focusedBranch && node.branchId !== focusedBranch
      node.element.classList.toggle('is-selected', isSelected)
      node.element.classList.toggle('is-dimmed', Boolean(isDimmed))
    })
  }, [focusedBranch, selectedRoleId])

  const adjustZoom = (amount) => {
    cameraDistanceRef.current = Math.max(10, Math.min(32, cameraDistanceRef.current + amount))
  }

  return (
    <section
      ref={stageRef}
      className="career-tree panel"
      id="career-map"
      aria-label="Interactive 3D career tree"
    >
      <canvas ref={canvasRef} className="career-tree-canvas" aria-hidden="true" />
      <div ref={labelsRef} className="career-tree-labels" />
      <div className="career-tree-toolbar">
        <div className="career-tree-title">
          <span className="panel-kicker">INTERACTIVE CAREER MAP</span>
          <h2>CS Career Tree <span>3D</span></h2>
          <p>Drag to rotate · scroll or use + / − to zoom · select a node</p>
        </div>
        <div className="career-tree-controls" aria-label="Career tree controls">
          {branches.map((branch) => (
            <button
              className={`tree-filter${focusedBranch === branch.id ? ' is-active' : ''}`}
              key={branch.id}
              type="button"
              onClick={() => {
                const nextBranch = focusedBranch === branch.id ? null : branch.id
                setFocusedBranch(nextBranch)
                const firstRole = branch.roles[0]
                if (firstRole) onSelectRole(firstRole.id)
              }}
              aria-pressed={focusedBranch === branch.id}
              style={{ '--node-color': branch.color }}
            >
              {branch.name}
            </button>
          ))}
          <button
            className="tree-control-button"
            type="button"
            onClick={() => setAutoRotate((current) => !current)}
            aria-pressed={autoRotate}
          >
            {autoRotate ? '⟳ Spin on' : '⟳ Spin off'}
          </button>
          <button className="tree-control-button zoom-control" type="button" onClick={() => adjustZoom(-2)} aria-label="Zoom in">＋</button>
          <button className="tree-control-button zoom-control" type="button" onClick={() => adjustZoom(2)} aria-label="Zoom out">−</button>
        </div>
      </div>
      <div className="tree-hint" aria-hidden="true">FOLLOW A BRANCH TO EXPLORE A ROLE</div>
    </section>
  )
}

export default CareerTree
