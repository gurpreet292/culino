import React, { useEffect } from 'react'
import { HouseholdProvider, useHousehold } from './context/HouseholdContext'
import { ToastProvider } from './context/ToastContext'
import { useHouseholdData } from './hooks/useHouseholdData'
import MealCalendar from './components/MealCalendar'
import RecipeBook from './components/RecipeBook'
import SmartPantry from './components/SmartPantry'
import AiRecipeBrainstorm from './components/AiRecipeBrainstorm'
import { DragDropContext } from 'react-beautiful-dnd'
import { setMeal } from './utils/mealPlan'

function InnerApp(){
  const { householdId, setHouseholdId } = useHousehold()
  const { household, recipes } = useHouseholdData(householdId)
  const [localHouseholdInput, setLocalHouseholdInput] = React.useState('')

  // For development convenience: if no householdId set, you can set it here.
  useEffect(()=>{
    if(!householdId){
      // TODO: replace with real selection. Set a placeholder id for dev.
      // setHouseholdId('demo-household')
    }
  },[householdId, setHouseholdId])

  async function onDragEnd(result){
    // When a recipe card (draggableId = recipeId) is dropped into a droppableId like "2025-11-17|Dinner",
    // update the household mealPlan in Firestore.
    const { destination, draggableId } = result
    if(!destination) return
    const droppableId = destination.droppableId
    if(!droppableId || droppableId === 'recipe-book') return
    // droppableId format: "yyyy-MM-dd|MealType"
    if(!droppableId.includes('|')) return
    const [dateStr, mealType] = droppableId.split('|')
    if(!householdId){
      console.warn('No household selected — cannot set meal')
      return
    }
    try{
      await setMeal(householdId, dateStr, mealType, draggableId)
    }catch(err){
      console.error('Failed to set meal', err)
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="min-h-screen flex">
        <aside className="w-80 p-4 border-r bg-white">
          <h2 className="text-xl font-semibold mb-4">Recipe Book</h2>
          <RecipeBook recipes={recipes} />
          <div className="mt-6">
            <h3 className="font-semibold">AI Recipe</h3>
            <AiRecipeBrainstorm pantry={(household && household.pantry) || []} />
          </div>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">Meal Calendar</h1>
              <div className="flex items-center space-x-2">
                <input value={localHouseholdInput} onChange={e=>setLocalHouseholdInput(e.target.value)} placeholder="householdId (dev)" className="px-2 py-1 border rounded" />
                <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={()=>{ if(localHouseholdInput) setHouseholdId(localHouseholdInput) }}>Set Household</button>
              </div>
            </div>
            <MealCalendar household={household} recipes={recipes} />
            <div className="mt-8">
              <h2 className="text-lg font-semibold mb-2">Pantry</h2>
              <SmartPantry householdId={householdId} pantry={(household && household.pantry) || []} />
            </div>
          </div>
        </main>
      </div>
    </DragDropContext>
  )
}

export default function App(){
  return (
    <HouseholdProvider>
      <ToastProvider>
        <InnerApp />
      </ToastProvider>
    </HouseholdProvider>
  )
}
