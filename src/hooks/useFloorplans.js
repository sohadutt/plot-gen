import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { fetchFloorplans, deleteFloorplan, duplicateFloorplan, updateFloorplan } from '../api/functions'

const initialQuery = { roomType: 'all', visibility: 'all', search: '', sort: 'edited', page: 1 }
const empty = { projects: [], total: 0, shared: 0, categories: {} }

export function useFloorplans({ pageSize = 20, stats = false } = {}) {
  const [query, setQuery] = useState(initialQuery)
  const [result, setResult] = useState(empty)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)

  const reload = () => setRevision((v) => v + 1)
  const filter = (changes) => {
    setLoading(true)
    setQuery((q) => ({ ...q, page: 1, ...changes }))
  }

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const timer = setTimeout(async () => {
      try {
        const data = await fetchFloorplans({
          ...query, pageSize, stats, signal,
          search: query.search.trim() || undefined,
          roomType: query.roomType === 'all' ? undefined : query.roomType
        })
        if (signal.aborted) return
        setResult(data)
        setFailed(false)
      } catch (error) {
        if (signal.aborted) return
        if (query.page > 1 && error.response?.status === 404) {
          setQuery((q) => ({ ...q, page: 1 }))
          return
        }
        setFailed(true)
        setResult(empty)
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }, query.search ? 250 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, pageSize, stats, revision])

  async function handleDelete(id) {
    try {
      await deleteFloorplan(id)
      toast.success('Floorplan deleted.')
      reload()
      return true
    } catch {
      toast.error('Could not delete floorplan.')
      return false
    }
  }

  async function handleDuplicate(project, name) {
    try {
      await duplicateFloorplan(project.id, name)
      toast.success(`Created private copy “${name}”.`)
      filter(initialQuery)
      return true
    } catch {
      toast.error('Could not copy this floorplan. Please try again.')
      return false
    }
  }

  async function change(project, fields, message) {
    try {
      const updated = await updateFloorplan(project.id, fields)
      setResult((current) => ({
        ...current,
        projects: current.projects.map((p) => p.id === updated.id ? updated : p)
      }))
      toast.success(message)
      reload()
      return true
    } catch {
      toast.error('Could not update floorplan.')
      return false
    }
  }

  return {
    ...result, query, filter, loading, failed, reload, pages: Math.ceil(result.total / pageSize),
    actions: {
      onDelete: handleDelete,
      onDuplicate: handleDuplicate,
      onRename: (project, name) => change(project, { name }, 'Project renamed.'),
      onTogglePublic: (project, isPublic) => change(project, { isPublic }, isPublic ? 'Public link enabled.' : 'Public link revoked.')
    }
  }
}
