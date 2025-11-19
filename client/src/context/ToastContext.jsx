import React, { createContext, useContext, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const ToastContext = createContext(null)

let idCounter = 0

export function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id)=>{
    setToasts(t=>t.filter(x=>x.id!==id))
  },[])

  // Keep track of pending undoable actions so we can cancel them on undo
  const pendingRef = useRef(new Map())

  const addUndoable = useCallback(({ message, doAction, undoAction, duration = 5000 })=>{
    const id = ++idCounter
    setToasts(t=>[...t, { id, message, actionLabel: 'Undo', onAction: async ()=>{
      // User clicked Undo before the scheduled action ran
      const timer = pendingRef.current.get(id)
      if(timer){
        clearTimeout(timer)
        pendingRef.current.delete(id)
      }
      if(undoAction) {
        try{ await undoAction() }catch(e){ console.error('undoAction failed', e) }
      }
      removeToast(id)
    }}])

    // Schedule the actual action to run after duration
    const timer = setTimeout(async ()=>{
      pendingRef.current.delete(id)
      try{ await doAction() }catch(e){ console.error('doAction failed', e) }
      removeToast(id)
    }, duration)
    pendingRef.current.set(id, timer)
    return id
  },[removeToast])

  const addToast = useCallback(({ message, actionLabel, onAction, duration = 5000 })=>{
    const id = ++idCounter
    setToasts(t=>[...t, { id, message, actionLabel, onAction }])
    if(duration > 0){
      setTimeout(()=> removeToast(id), duration)
    }
    return id
  },[removeToast])

  return (
    <ToastContext.Provider value={{ addToast, removeToast, toasts, setToasts }}>
      {children}
      <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 60 }}>
        <AnimatePresence initial={false}>
          {toasts.map(t=> (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.18 }} style={{ marginBottom: 8 }}>
              <div style={{ background: 'white', border: '1px solid #e6eef7', padding: 10, borderRadius: 8, boxShadow: '0 4px 12px rgba(2,6,23,0.08)', minWidth: 240 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 14 }}>{t.message}</div>
                  {t.actionLabel ? (
                    <button onClick={() => { t.onAction && t.onAction(); removeToast(t.id) }} style={{ marginLeft: 12, background: 'transparent', color: '#2563eb', border: 'none', cursor: 'pointer' }}>{t.actionLabel}</button>
                  ) : null}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(){
  return useContext(ToastContext)
}

export default ToastContext
