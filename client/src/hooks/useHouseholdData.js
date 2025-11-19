import { useEffect, useState } from 'react'
import { doc, onSnapshot, collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'

export function useHouseholdData(householdId){
  const [household, setHousehold] = useState(null)
  const [recipes, setRecipes] = useState([])

  useEffect(()=>{
    if(!householdId) return
    const unsub = onSnapshot(doc(db, 'households', householdId), snap=>{
      setHousehold(snap.exists() ? { id: snap.id, ...snap.data() } : null)
    })
    return ()=>unsub()
  },[householdId])

  useEffect(()=>{
    // Fetch all recipes (could be optimized / paged)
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
