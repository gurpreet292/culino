import React from 'react'
import { Droppable } from 'react-beautiful-dnd'
import { removeMeal, setMeal } from '../utils/mealPlan'
import { useToast } from '../context/ToastContext'
import { format, addDays, startOfWeek } from 'date-fns'
// MealCalendar only renders the calendar and droppable slots.
// Firestore updates are handled via the shared util `setMeal`.

const MEAL_TYPES = ['Breakfast','Lunch','Dinner']

function DayColumn({ dateStr, mealsForDate, recipes, householdId }){
  const toast = useToast() || {}
  const addToast = toast.addToast
  const addUndoable = toast.addUndoable
  return (
    <div className="flex-1 border rounded bg-white p-2">
      <div className="text-sm font-semibold mb-2">{format(new Date(dateStr),'EEE dd')}</div>
      <div className="space-y-2">
        {MEAL_TYPES.map((mealType)=>{
          const droppableId = `${dateStr}|${mealType}`
          const existing = (mealsForDate || []).find(m=>m.mealType===mealType)
          return (
            <Droppable droppableId={droppableId} key={droppableId}>
              {(provided, snapshot)=> (
                <div ref={provided.innerRef} {...provided.droppableProps} className={`min-h-[64px] p-2 rounded border ${snapshot.isDraggingOver? 'bg-indigo-50 border-indigo-200':''}`}>
                  <div className="text-xs text-gray-500">{mealType}</div>
                  {existing ? (
                    (()=>{
                      const recipe = recipes.find(r=>r.id === existing.recipeId)
                      if(recipe) return (
                        <div className="mt-2 p-2 bg-gray-50 rounded flex items-center space-x-3">
                          <div className="flex items-center space-x-3 flex-1">
                            {recipe.imageUrl ? <img src={recipe.imageUrl} alt={recipe.title} className="w-10 h-10 object-cover rounded" /> : <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">🍽️</div>}
                            <div className="text-sm font-medium">{recipe.title}</div>
                          </div>
                          <button onClick={async (e)=>{ 
                            e.stopPropagation(); 
                            if(!householdId) return; 
                            // Use optimistic undo: schedule the remove to run after 5s; allow undo
                            if(addUndoable){
                              addUndoable({
                                message: `${mealType} will be removed`,
                                duration: 5000,
                                doAction: async ()=>{
                                  await removeMeal(householdId, dateStr, mealType)
                                },
                                undoAction: async ()=>{
                                  // nothing to do here because we haven't removed yet
                                }
                              })
                            } else {
                              try{ await removeMeal(householdId, dateStr, mealType) }catch(err){ console.error(err) }
                            }
                          }} title="Remove" className="text-red-500 hover:text-red-700 px-2">×</button>
                        </div>
                      )
                      return (<div className="mt-2 p-2 bg-gray-50 rounded text-sm">Planned: {existing.recipeId}</div>)
                    })()
                  ) : (
                    <div className="mt-2 text-xs text-gray-400">Drop a recipe here</div>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          )
        })}
      </div>
    </div>
  )
}

export default function MealCalendar({ household, recipes = [] }){
  // Compute week starting Monday
  const start = startOfWeek(new Date(), { weekStartsOn: 1 })
  const dates = Array.from({length:7}).map((_,i)=> format(addDays(start,i),'yyyy-MM-dd'))

  const mealPlan = household?.mealPlan || {}

  return (
    <div className="grid grid-cols-7 gap-3">
      {dates.map(d=> (
        <DayColumn key={d} dateStr={d} mealsForDate={mealPlan[d]} recipes={recipes} householdId={household?.id} />
      ))}
    </div>
  )
}
