import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ title, children, onClose, className = '' }) {
  const dialog = useRef(null)
  useEffect(() => {
    const current = dialog.current
    current.showModal()
    return () => current.close()
  }, [])

  return (
    <dialog className={`sw-dialog ${className}`} aria-label={title} ref={dialog}
      onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose() }}>
      <div className="sw-dialog-inside">
        <button className="sw-circle sw-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        {children}
      </div>
    </dialog>
  )
}
