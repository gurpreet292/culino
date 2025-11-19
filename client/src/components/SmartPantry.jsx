import React, { useState } from 'react'
import { db } from '../firebase'
import { doc, updateDoc, arrayUnion } from 'firebase/firestore'

export default function SmartPantry({ householdId, pantry }){
  const [item, setItem] = useState('')
  const [expires, setExpires] = useState('')

  function daysUntil(dateStr){
    if(!dateStr) return Infinity
    const diff = (new Date(dateStr) - new Date()) / (1000*60*60*24)
    return Math.ceil(diff)
  }

  async function addItem(e){
    e.preventDefault()
    if(!householdId || !item) return
    const householdRef = doc(db, 'households', householdId)
    const payload = { item, expires: expires || null, addedBy: 'local' }
    await updateDoc(householdRef, { pantry: arrayUnion(payload) })
    setItem('')
    setExpires('')
  }

  return (
    <div className="bg-white p-4 rounded shadow-sm">
      <div className="grid grid-cols-2 gap-3">
        {pantry.map((p, idx)=>{
          const days = daysUntil(p.expires)
          const warn = days <= 3
          return (
            <div key={idx} className={`p-2 border rounded flex items-center justify-between ${warn? 'bg-yellow-50 border-yellow-200':''}`}>
              <div>
                <div className="font-medium">{p.item}</div>
                {p.expires ? <div className="text-xs text-gray-500">Expires: {p.expires} ({days}d)</div>:null}
              </div>
            </div>
          )
        })}
      </div>

      <form className="mt-4 flex space-x-2" onSubmit={addItem}>
        <input className="flex-1 p-2 border rounded" placeholder="New item" value={item} onChange={e=>setItem(e.target.value)} />
        <input type="date" className="p-2 border rounded" value={expires} onChange={e=>setExpires(e.target.value)} />
        <button className="px-3 py-2 bg-indigo-600 text-white rounded">Add</button>
      </form>
    </div>
  )
}
