import { useEffect, useState } from 'react'
import { doc, onSnapshot, collection, getDocs } from 'firebase/firestore'
import { db, hasFirebaseConfig } from '../firebase'

const demoRecipes = [
  { id: 'demo-r1', title: 'Lemon Herb Chicken', imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80', description: 'Bright and savory dinner option' },
  { id: 'demo-r2', title: 'Veggie Rice Bowl', imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80', description: 'Fresh and filling' },
  { id: 'demo-r3', title: 'Pesto Pasta', imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80', description: 'Quick comfort meal' },
]

const demoHousehold = {
  id: 'demo-household',
  pantry: ['Chicken', 'Broccoli', 'Rice', 'Tomato', 'Garlic'],
  mealPlan: {}
}

export function useHouseholdData(householdId){
  const [household, setHousehold] = useState(demoHousehold)
  const [recipes, setRecipes] = useState(demoRecipes)

  useEffect(()=>{
    if (!hasFirebaseConfig || !householdId) {
      setHousehold(demoHousehold)
      setRecipes(demoRecipes)
      return
    }

    const unsub = onSnapshot(doc(db, 'households', householdId), snap=>{
      setHousehold(snap.exists() ? { id: snap.id, ...snap.data() } : demoHousehold)
    })
    return ()=>unsub()
  },[householdId])

  useEffect(()=>{
    if (!hasFirebaseConfig) {
      setRecipes(demoRecipes)
      return
    }

    let mounted = true
    async function load(){
      const q = collection(db, 'recipes')
      const snaps = await getDocs(q)
      if(!mounted) return
      setRecipes(snaps.docs.map(d=>({ id: d.id, ...d.data() })))
    }
    load()
    return ()=>{ mounted=false }
  },[])

  return { household, recipes }
}
