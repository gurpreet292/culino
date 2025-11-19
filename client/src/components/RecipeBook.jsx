import React from 'react'
import RecipeCard from './RecipeCard'
import { Droppable, Draggable } from 'react-beautiful-dnd'

export default function RecipeBook({ recipes }){
  return (
    <div className="h-[60vh] overflow-auto">
      <Droppable droppableId="recipe-book" isDropDisabled={true} direction="vertical">
        {(provided)=> (
          <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3">
            {recipes.map((r, index)=> (
              <Draggable draggableId={r.id} index={index} key={r.id}>
                {(providedDraggable, snapshot)=> (
                  <div ref={providedDraggable.innerRef} {...providedDraggable.draggableProps} {...providedDraggable.dragHandleProps}>
                    <RecipeCard recipe={r} provided={providedDraggable} snapshot={snapshot} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
