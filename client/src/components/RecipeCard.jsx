import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

function Folded({ recipe }){
  return (
    <div className="flex items-center space-x-3">
      {recipe.imageUrl ? (
        <img src={recipe.imageUrl} alt={recipe.title} className="w-16 h-16 object-cover rounded" />
      ) : (
        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">🍽️</div>
      )}
      <div className="flex-1">
        <div className="font-semibold">{recipe.title}</div>
        <div className="text-sm text-gray-500">{recipe.ingredients?.slice(0,2).join(', ')}{recipe.ingredients?.length>2?'…':''}</div>
      </div>
    </div>
  )
}

export default function RecipeCard({ recipe, provided, snapshot }){
  const [open, setOpen] = useState(false)

  function toggle(e){
    // Avoid toggling when clicking interactive elements inside
    setOpen(o=>!o)
  }

  function onKeyDown(e){
    if(e.key === 'Enter' || e.key === ' '){
      e.preventDefault()
      toggle()
    }
  }

  return (
    <motion.div
      layout
      initial={{ borderRadius: 8 }}
      className={`bg-white p-3 shadow-sm rounded cursor-pointer ${snapshot && snapshot.isDragging? 'ring-2 ring-indigo-300':''}`}
      ref={provided ? provided.innerRef : null}
      {...(provided ? provided.draggableProps : {})}
      {...(provided ? provided.dragHandleProps : {})}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={toggle}
      onKeyDown={onKeyDown}
    >
      <AnimatePresence initial={false}>
        {!open ? (
          <motion.div key="folded" initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:6 }} transition={{ type: 'spring', stiffness: 350, damping: 30 }}>
            <Folded recipe={recipe} />
          </motion.div>
        ) : (
          <motion.div key="open" initial={{ opacity:0, scale:0.98 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.98 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
            <div className="flex items-start space-x-4">
              <div className="w-24 h-24 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                {recipe.imageUrl ? <img src={recipe.imageUrl} alt="" className="w-full h-full object-cover"/> : null}
              </div>
              <div>
                <div className="font-bold text-lg">{recipe.title}</div>
                <div className="mt-2 text-sm text-gray-700">
                  <strong>Ingredients:</strong>
                  <ul className="list-disc pl-5 mt-1">
                    {recipe.ingredients?.map((ing, idx)=> <li key={idx}>{ing}</li>)}
                  </ul>
                </div>
                <div className="mt-2 text-sm text-gray-700"><strong>Instructions:</strong>
                  <p className="mt-1 whitespace-pre-wrap">{recipe.instructions}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
