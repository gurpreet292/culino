import React, { createContext, useContext, useState } from 'react'

const HouseholdContext = createContext(null)

export function HouseholdProvider({ children }){
  // Under-specification: we expose a householdId state that in a real app
  // would come from user selection / auth. For now, set as null and expect
  // a loader component or dev override to set it.
  const [householdId, setHouseholdId] = useState(null)

  return (
    <HouseholdContext.Provider value={{ householdId, setHouseholdId }}>
      {children}
    </HouseholdContext.Provider>
  )
}

export function useHousehold(){
  return useContext(HouseholdContext)
}
