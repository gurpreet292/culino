# Firestore Data Models — Culina

This document describes the core Firestore collections and example shapes used by Culina. Small, reasonable assumptions are noted below.

Collections

1) households (collection)

- Document ID: householdId
- Fields:
  - name: string — e.g., "The 'A' Team"
  - members: string[] — array of userId strings
  - pantry: Array<{ item: string, expires?: string (ISO yyyy-mm-dd), addedBy: string }>
  - mealPlan: Map — mapping date string (ISO yyyy-mm-dd) -> array of meal objects

Example household doc:

{
  name: "Family",
  members: ["uid1", "uid2"],
  pantry: [ { item: "Milk", expires: "2025-11-10", addedBy: "uid1" } ],
  mealPlan: {
    "2025-11-17": [ { mealType: "Dinner", recipeId: "xyz123" } ],
    "2025-11-18": [ { mealType: "Lunch", recipeId: "abc987" } ]
  }
}

Notes/Assumptions:
- The prompt suggested mealPlan values were a single object per date. To support multiple meal types per day (Breakfast/Lunch/Dinner), this design uses an array of meal objects per date. Each meal object: { mealType: string, recipeId: string }

2) users (collection)

- Document ID: userId (from Firebase Auth)
- Fields:
  - email: string
  - displayName: string
  - householdId: string

3) recipes (collection)

- Document ID: recipeId
- Fields:
  - title: string
  - ingredients: string[]
  - instructions: string
  - imageUrl?: string
  - createdBy: string (userId or "AI")


Usage patterns
- Real-time collaboration: household documents are small and updated with array/field updates. Client components should listen to household doc snapshots.
- Adding a pantry item: update the household doc's pantry with arrayUnion or write the new array.
- Adding a recipe: add a new document to the recipes collection.
