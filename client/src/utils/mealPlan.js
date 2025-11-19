import { doc, runTransaction } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Set a meal for a household on a given date and mealType.
 * mealType: e.g. 'Breakfast'|'Lunch'|'Dinner'
 * recipeId: the id of the recipe document
 */
/**
 * Transactional setMeal: uses a Firestore transaction to atomically set the meal.
 */
export async function setMeal(householdId, dateStr, mealType, recipeId){
  if(!householdId) throw new Error('householdId required')
  const householdRef = doc(db, 'households', householdId)
  return runTransaction(db, async (transaction)=>{
    const snap = await transaction.get(householdRef)
    if(!snap.exists()) throw new Error('household not found')
    const data = snap.data()
    const mp = data.mealPlan || {}
    const arr = mp[dateStr] ? [...mp[dateStr].filter(m => m.mealType !== mealType)] : []
    arr.push({ mealType, recipeId })
    const updated = { ...mp, [dateStr]: arr }
    transaction.update(householdRef, { mealPlan: updated })
    return { ok: true }
  })
}

/**
 * Transactional removeMeal: removes a meal entry for mealType on dateStr.
 * Returns the removed meal object (or null) so callers can offer undo.
 */
export async function removeMeal(householdId, dateStr, mealType){
  if(!householdId) throw new Error('householdId required')
  const householdRef = doc(db, 'households', householdId)
  return runTransaction(db, async (transaction)=>{
    const snap = await transaction.get(householdRef)
    if(!snap.exists()) throw new Error('household not found')
    const data = snap.data()
    const mp = data.mealPlan || {}
    const list = mp[dateStr] ? [...mp[dateStr]] : []
    const removed = list.find(m => m.mealType === mealType) || null
    const arr = list.filter(m => m.mealType !== mealType)
    const updated = { ...mp, [dateStr]: arr }
    transaction.update(householdRef, { mealPlan: updated })
    return removed
  })
}
