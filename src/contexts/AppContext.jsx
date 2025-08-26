import React, { createContext, useContext, useState } from 'react'

const AppContext = createContext({})

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

export const AppProvider = ({ children }) => {
  const [papers, setPapers] = useState([])
  const [currentPaper, setCurrentPaper] = useState(null)
  const [simulationRuns, setSimulationRuns] = useState([])

  const addPaper = (paper) => {
    setPapers(prev => [...prev, paper])
  }

  const updatePaper = (paperId, updates) => {
    setPapers(prev => 
      prev.map(paper => 
        paper.paperId === paperId ? { ...paper, ...updates } : paper
      )
    )
  }

  const addSimulationRun = (run) => {
    setSimulationRuns(prev => [...prev, run])
  }

  const updateSimulationRun = (runId, updates) => {
    setSimulationRuns(prev =>
      prev.map(run =>
        run.runId === runId ? { ...run, ...updates } : run
      )
    )
  }

  const value = {
    papers,
    setPapers,
    currentPaper,
    setCurrentPaper,
    simulationRuns,
    setSimulationRuns,
    addPaper,
    updatePaper,
    addSimulationRun,
    updateSimulationRun,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}