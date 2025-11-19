import React, { useState } from 'react'
import { db } from '../firebase'
import { collection, addDoc } from 'firebase/firestore'

export default function AiRecipeBrainstorm({ pantry }){
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  async function generate(e){
    e.preventDefault()
    setLoading(true)
    try{
      const res = await fetch('/api/generate-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, pantry })
      })
      const data = await res.json()
      // Expecting JSON: { title, ingredients, instructions }
      if(data && data.title){
        await addDoc(collection(db, 'recipes'), { ...data, createdBy: 'AI' })
        setPrompt('')
      } else {
        console.error('Invalid response', data)
      }
    }catch(err){
      console.error(err)
    }finally{
      setLoading(false)
    }
  }

  return (
    <form onSubmit={generate} className="mt-3">
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="E.g. We have chicken and broccoli. Suggest a spicy dinner." className="w-full p-2 border rounded resize-none h-20" />
      <div className="flex items-center justify-between mt-2">
        <div className="text-xs text-gray-500">Context: {pantry.length} pantry items</div>
        <button className="px-3 py-1 bg-indigo-600 text-white rounded" disabled={loading}>{loading? 'Generating…':'Generate'}</button>
      </div>
    </form>
  )
}
