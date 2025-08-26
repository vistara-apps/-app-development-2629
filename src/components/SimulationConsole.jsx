import React, { useState, useEffect } from 'react'
import { Play, Code, Terminal, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { generateSimulationCode, generateComparisonReport } from '../lib/openai'
import { useApp } from '../contexts/AppContext'
import { toast } from 'sonner'

const SimulationConsole = ({ paper, variant = 'running' }) => {
  const { addSimulationRun, updateSimulationRun } = useApp()
  const [simulationCode, setSimulationCode] = useState('')
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState('idle') // idle, generating, running, completed, error
  const [currentRun, setCurrentRun] = useState(null)

  const statusConfig = {
    idle: { icon: Code, color: 'text-text', bg: 'bg-muted' },
    generating: { icon: Loader2, color: 'text-blue-600', bg: 'bg-blue-50' },
    running: { icon: Loader2, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    completed: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    error: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' }
  }

  const generateCode = async () => {
    setStatus('generating')
    try {
      const code = await generateSimulationCode(paper, paper.title)
      setSimulationCode(code)
      setStatus('idle')
      toast.success('Simulation code generated successfully!')
    } catch (error) {
      console.error('Error generating code:', error)
      setStatus('error')
      toast.error('Failed to generate simulation code')
    }
  }

  const runSimulation = async () => {
    if (!simulationCode) {
      toast.error('Please generate simulation code first')
      return
    }

    setStatus('running')
    const runId = Date.now().toString()
    
    const newRun = {
      runId,
      paperId: paper.paperId,
      userId: 'current-user', // In real app, get from auth context
      simulationCode,
      executionOutput: '',
      comparisonReport: '',
      runStatus: 'running',
      createdAt: new Date().toISOString()
    }

    addSimulationRun(newRun)
    setCurrentRun(newRun)

    // Simulate code execution with realistic output
    try {
      await new Promise(resolve => setTimeout(resolve, 3000)) // Simulate execution time
      
      const mockOutput = `
Simulation Results:
==================
Parameters initialized successfully
Running computational model...
Iteration 1/100: Energy = 4.23 eV
Iteration 50/100: Energy = 4.18 eV
Iteration 100/100: Energy = 4.15 eV

Final Results:
- Average energy: 4.16 ± 0.02 eV
- Convergence achieved in 87 iterations
- Simulation completed successfully

Key Findings:
- Temperature dependence shows linear relationship
- Material properties match theoretical predictions
- Error margin: ±2.3%
      `

      setOutput(mockOutput)
      
      // Generate comparison report
      const comparisonReport = await generateComparisonReport(
        paper.extractedResults,
        mockOutput,
        paper.title
      )

      updateSimulationRun(runId, {
        executionOutput: mockOutput,
        comparisonReport,
        runStatus: 'completed'
      })

      setStatus('completed')
      toast.success('Simulation completed successfully!')
    } catch (error) {
      console.error('Simulation error:', error)
      setStatus('error')
      setOutput('Error: Simulation failed to execute properly')
      updateSimulationRun(runId, {
        runStatus: 'error',
        executionOutput: 'Error: Simulation failed to execute properly'
      })
      toast.error('Simulation failed')
    }
  }

  const StatusIcon = statusConfig[status].icon

  if (variant === 'completed' && currentRun) {
    return (
      <div className="bg-surface rounded-lg shadow-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-heading flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>Simulation Completed</span>
          </h3>
          <span className="text-sm text-text/70">
            {new Date(currentRun.createdAt).toLocaleString()}
          </span>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-text mb-3">Execution Output</h4>
            <pre className="bg-black text-green-400 p-4 rounded-md overflow-x-auto text-sm font-mono">
              {currentRun.executionOutput}
            </pre>
          </div>

          {currentRun.comparisonReport && (
            <div>
              <h4 className="font-medium text-text mb-3">Comparison Report</h4>
              <div className="bg-muted rounded-md p-4">
                <pre className="whitespace-pre-wrap text-sm text-text">
                  {currentRun.comparisonReport}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-surface rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-heading flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-primary" />
          <span>Simulation Console</span>
        </h3>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[status].bg} ${statusConfig[status].color} flex items-center space-x-2`}>
          <StatusIcon className={`w-4 h-4 ${status === 'generating' || status === 'running' ? 'animate-spin' : ''}`} />
          <span className="capitalize">{status}</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Code Generation */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-text">Simulation Code</h4>
            <button
              onClick={generateCode}
              disabled={status === 'generating' || status === 'running'}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <Code className="w-4 h-4" />
              <span>Generate Code</span>
            </button>
          </div>
          <div className="bg-gray-900 rounded-md p-4 min-h-[200px]">
            {simulationCode ? (
              <pre className="text-gray-300 text-sm overflow-x-auto">
                <code>{simulationCode}</code>
              </pre>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-500">
                Click "Generate Code" to create simulation code
              </div>
            )}
          </div>
        </div>

        {/* Execution Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={runSimulation}
            disabled={!simulationCode || status === 'generating' || status === 'running'}
            className="bg-accent text-white px-6 py-2 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>Run Simulation</span>
          </button>
        </div>

        {/* Output */}
        {output && (
          <div>
            <h4 className="font-medium text-text mb-3">Output</h4>
            <pre className="bg-black text-green-400 p-4 rounded-md overflow-x-auto text-sm font-mono max-h-64">
              {output}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default SimulationConsole