import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar, TabBar } from '../components/Navigation'
import { CaptureBar, CaptureSheet } from '../components/Capture'
import { Toast } from '../components/Toast'
import { CaptureContext } from './captureContext'
import { useStore } from '../../logic/store'

/** Shell for tab screens: sidebar on desktop, capture bar + tab bar on phone, capture sheet and toast everywhere. */
export function AppShell() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const open = useCallback(() => setSheetOpen(true), [])
  const noteUserAction = useStore((s) => s.noteUserAction)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      noteUserAction()
      const t = e.target as HTMLElement
      const typing = t.closest('input, textarea, select, [contenteditable="true"]')
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        setSheetOpen(true)
      }
    }
    const onPointer = () => noteUserAction()
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [noteUserAction])

  return (
    <CaptureContext.Provider value={{ open }}>
      <div className="desk:flex">
        <div className="hidden desk:block">
          <Sidebar />
        </div>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
        <div className="fixed inset-x-0 bottom-0 z-20 desk:hidden">
          <div className="mx-auto max-w-[640px]">
            <CaptureBar onOpen={open} />
            <TabBar />
          </div>
        </div>
        <Toast />
        <CaptureSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
      </div>
    </CaptureContext.Provider>
  )
}
