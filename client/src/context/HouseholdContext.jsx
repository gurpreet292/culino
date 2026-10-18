import React, { createContext, useContext, useState } from 'react'

const HouseholdContext = createContext(null)

export function HouseholdProvider({ children }){
  const [householdId, setHouseholdId] = useState('demo-household')

  return (
    <HouseholdContext.Provider value={{ householdId, setHouseholdId }}>
      {children}
    </HouseholdContext.Provider>
  )
}

export function useHousehold(){
  return useContext(HouseholdContext)
}
