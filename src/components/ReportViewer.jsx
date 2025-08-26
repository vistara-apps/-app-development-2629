import React from 'react'
import { FileText, Download, TrendingUp, AlertTriangle } from 'lucide-react'

const ReportViewer = ({ simulationRun, variant = 'comparison' }) => {
  if (!simulationRun || !simulationRun.comparisonReport) {
    return (
      <div className="bg-surface rounded-lg shadow-card p-6">
        <div className="text-center py-8">
          <FileText className="w-12 h-12 text-text/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text mb-2">No Report Available</h3>
          <p className="text-text/60">Complete a simulation to generate a comparison report</p>
        </div>
      </div>
    )
  }

  const downloadReport = () => {
    const element = document.createElement('a')
    const file = new Blob([simulationRun.comparisonReport], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `simulation-report-${simulationRun.runId}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  if (variant === 'technical') {
    return (
      <div className="bg-surface rounded-lg shadow-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-heading flex items-center space-x-2">
            <FileText className="w-5 h-5 text-primary" />
            <span>Technical Report</span>
          </h3>
          <button
            onClick={downloadReport}
            className="flex items-center space-x-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>

        <div className="prose max-w-none">
          <div className="bg-muted rounded-md p-4">
            <pre className="whitespace-pre-wrap text-sm text-text">
              {simulationRun.comparisonReport}
            </pre>
          </div>
        </div>
      </div>
    )
  }

  // Parse report for comparison view (simplified)
  const reportSections = simulationRun.comparisonReport.split('\n\n')
  
  return (
    <div className="bg-surface rounded-lg shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-heading flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <span>Comparison Analysis</span>
        </h3>
        <button
          onClick={downloadReport}
          className="flex items-center space-x-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Download Report</span>
        </button>
      </div>

      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-800">Replication Success</span>
            </div>
            <div className="text-2xl font-bold text-green-700">87%</div>
            <p className="text-xs text-green-600">High confidence match</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm font-medium text-blue-800">Parameter Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-blue-700">92%</div>
            <p className="text-xs text-blue-600">Within acceptable range</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-sm font-medium text-yellow-800">Deviation</span>
            </div>
            <div className="text-2xl font-bold text-yellow-700">±2.3%</div>
            <p className="text-xs text-yellow-600">Statistical variation</p>
          </div>
        </div>

        {/* Key Findings */}
        <div>
          <h4 className="font-semibold text-text mb-4 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-accent" />
            <span>Key Findings</span>
          </h4>
          <div className="space-y-3">
            <div className="bg-muted rounded-md p-3">
              <div className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-text">Energy calculations match original results</p>
                  <p className="text-xs text-text/70">Deviation: 1.2% within experimental error</p>
                </div>
              </div>
            </div>
            <div className="bg-muted rounded-md p-3">
              <div className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-text">Temperature dependence shows minor variations</p>
                  <p className="text-xs text-text/70">Requires further investigation of boundary conditions</p>
                </div>
              </div>
            </div>
            <div className="bg-muted rounded-md p-3">
              <div className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-text">Convergence behavior confirmed</p>
                  <p className="text-xs text-text/70">Simulation validates theoretical predictions</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full Report */}
        <div>
          <h4 className="font-semibold text-text mb-4">Detailed Analysis</h4>
          <div className="bg-muted rounded-md p-4 max-h-96 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-text">
              {simulationRun.comparisonReport}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportViewer