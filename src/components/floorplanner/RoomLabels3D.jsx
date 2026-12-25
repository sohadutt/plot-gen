import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { Dimensioning } from '@blueprint3d/core/dimensioning'
import { cn } from '../../lib/utils'

export function RoomLabels3D({ blueprint3d, active }) {
  const [labels, setLabels] = useState([])

  useEffect(() => {
    if (!active || !blueprint3d) return

    const three = blueprint3d.three
    const floorplan = blueprint3d.model.floorplan

    const recompute = () => {
      const next = floorplan.getRooms().map((room) => {
        const center = room.getCenter()
        const screen = three.projectVector(new THREE.Vector3(center.x, 4, center.y))
        return {
          uuid: room.getUuid(),
          room,
          name: room.getName(),
          area: Dimensioning.cmSquaredToAreaMeasure(room.getArea()),
          x: screen.x,
          y: screen.y,
          tooSmall: room.getWidth() < 80 || room.getDepth() < 80
        }
      })
      setLabels(next)
    }

    let frame
    const schedule = () => {
      if (frame != null) return
      frame = requestAnimationFrame(() => {
        frame = null
        recompute()
      })
    }
    schedule()
    three.controls.cameraMovedCallbacks.add(schedule)
    floorplan.fireOnUpdatedRooms(schedule)
    floorplan.roomNamesChangedCallbacks.add(schedule)

    return () => {
      cancelAnimationFrame(frame)
      three.controls.cameraMovedCallbacks.remove(schedule)
      floorplan.removeOnUpdatedRooms(schedule)
      floorplan.roomNamesChangedCallbacks.remove(schedule)
    }
  }, [active, blueprint3d])

  if (!active || !blueprint3d) return null

  return (
    <>
      {labels
        .filter((l) => !l.tooSmall)
        .map((l) => (
          <button
            key={l.uuid}
            onClick={() => blueprint3d.three.focusOnRoom(l.room)}
            className="glass pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 select-none rounded-2xl px-3 py-1.5 text-center transition-transform hover:scale-105"
            style={{ left: l.x, top: l.y }}
          >
            {l.name && <div className="text-sm font-semibold">{l.name}</div>}
            <div className={cn('text-xs font-medium', l.name && 'text-ink-muted')}>{l.area}</div>
          </button>
        ))}
    </>
  )
}
