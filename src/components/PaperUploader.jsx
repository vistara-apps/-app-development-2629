import React, { useState } from 'react'
import { Upload, FileText, Link, Loader2 } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { analyzePhysicsPaper } from '../lib/openai'
import { toast } from 'sonner'

const PaperUploader = ({ onUploadComplete }) => {
  const { addPaper } = useApp()
  const [dragActive, setDragActive] = useState(false)
  const [loading, setLoading] = useState(false)
  const [url, setUrl] = useState('')
  const [uploadMode, setUploadMode] = useState('file') // 'file' or 'url'

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleFileUpload = async (file) => {
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file')
      return
    }

    setLoading(true)
    try {
      // Mock file reading (in real app, would extract text from PDF)
      const mockPaperText = `This is a physics research paper about ${file.name.replace('.pdf', '')}. The paper investigates quantum mechanical phenomena and their applications in modern technology. The methodology involves computational simulations and experimental validation of theoretical predictions.`
      
      const analysis = await analyzePhysicsPaper(mockPaperText, file.name)
      
      const newPaper = {
        paperId: Date.now().toString(),
        title: file.name.replace('.pdf', ''),
        authors: ['Dr. Smith', 'Dr. Johnson'],
        url: null,
        uploadDate: new Date().toISOString(),
        extractedMethods: analysis.methodology,
        extractedParameters: analysis.parameters,
        extractedResults: analysis.results,
        hypotheses: analysis.hypotheses,
        materials: analysis.materials,
        simulationApproach: analysis.simulationApproach,
        complexity: analysis.complexity,
        simulationCode: null,
        reportUrl: null,
        status: 'analyzed'
      }

      addPaper(newPaper)
      toast.success('Paper analyzed successfully!')
      onUploadComplete?.(newPaper)
    } catch (error) {
      console.error('Error processing paper:', error)
      toast.error('Error analyzing paper. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleUrlSubmit = async (e) => {
    e.preventDefault()
    if (!url.trim()) return

    setLoading(true)
    try {
      // Mock URL processing
      const paperTitle = url.includes('arxiv') 
        ? 'Quantum Computing Applications in Materials Science'
        : 'Advanced Physics Research Paper'
      
      const mockPaperText = `This is a physics research paper titled "${paperTitle}". The paper investigates advanced quantum mechanical phenomena and their practical applications. The research methodology combines theoretical analysis with computational modeling.`
      
      const analysis = await analyzePhysicsPaper(mockPaperText, paperTitle)
      
      const newPaper = {
        paperId: Date.now().toString(),
        title: paperTitle,
        authors: ['Dr. Wilson', 'Prof. Anderson'],
        url: url,
        uploadDate: new Date().toISOString(),
        extractedMethods: analysis.methodology,
        extractedParameters: analysis.parameters,
        extractedResults: analysis.results,
        hypotheses: analysis.hypotheses,
        materials: analysis.materials,
        simulationApproach: analysis.simulationApproach,
        complexity: analysis.complexity,
        simulationCode: null,
        reportUrl: null,
        status: 'analyzed'
      }

      addPaper(newPaper)
      toast.success('Paper analyzed successfully!')
      setUrl('')
      onUploadComplete?.(newPaper)
    } catch (error) {
      console.error('Error processing paper:', error)
      toast.error('Error analyzing paper. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-surface rounded-lg shadow-card p-6">
      <h3 className="text-heading mb-6">Upload Research Paper</h3>
      
      {/* Upload Mode Toggle */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setUploadMode('file')}
          className={`px-4 py-2 rounded-md transition-colors ${
            uploadMode === 'file' 
              ? 'bg-primary text-white' 
              : 'bg-muted text-text hover:bg-muted/80'
          }`}
        >
          Upload File
        </button>
        <button
          onClick={() => setUploadMode('url')}
          className={`px-4 py-2 rounded-md transition-colors ${
            uploadMode === 'url' 
              ? 'bg-primary text-white' 
              : 'bg-muted text-text hover:bg-muted/80'
          }`}
        >
          From URL
        </button>
      </div>

      {uploadMode === 'file' ? (
        /* File Upload */
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {loading ? (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-text">Analyzing paper...</p>
            </div>
          ) : (
            <>
              <Upload className="w-12 h-12 text-text/50 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-text mb-2">
                Drop your PDF here, or click to browse
              </h4>
              <p className="text-text/60 mb-4">
                Supports PDF files up to 10MB
              </p>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Choose File
              </label>
            </>
          )}
        </div>
      ) : (
        /* URL Input */
        <form onSubmit={handleUrlSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Paper URL (arXiv, DOI, etc.)
            </label>
            <div className="relative">
              <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text/50" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="https://arxiv.org/abs/..."
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="w-full bg-primary text-white py-2 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Analyze Paper</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  )
}

export default PaperUploader