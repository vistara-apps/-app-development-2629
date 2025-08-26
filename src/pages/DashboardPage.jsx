import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useApp } from '../contexts/AppContext'
import { Navigate } from 'react-router-dom'
import { Plus, Search, Filter, BookOpen, Play, FileText, Clock } from 'lucide-react'
import PaperUploader from '../components/PaperUploader'
import MethodologyViewer from '../components/MethodologyViewer'

const DashboardPage = () => {
  const { user, loading } = useAuth()
  const { papers } = useApp()
  const [showUploader, setShowUploader] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse-slow">
            <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
          </div>
          <p className="text-text/70">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  const filteredPapers = papers.filter(paper => {
    const matchesSearch = paper.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paper.authors.some(author => author.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesFilter = filterStatus === 'all' || paper.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const getStatusIcon = (status) => {
    switch (status) {
      case 'analyzed': return <BookOpen className="w-4 h-4" />
      case 'simulating': return <Play className="w-4 h-4" />
      case 'completed': return <FileText className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'analyzed': return 'text-blue-600 bg-blue-50'
      case 'simulating': return 'text-yellow-600 bg-yellow-50'
      case 'completed': return 'text-green-600 bg-green-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <div className="py-8">
      <div className="container">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text mb-2">Research Dashboard</h1>
            <p className="text-text/70">Manage your physics paper analysis and simulations</p>
          </div>
          <button
            onClick={() => setShowUploader(true)}
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Upload Paper</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text/60 text-sm">Total Papers</p>
                <p className="text-2xl font-bold text-text">{papers.length}</p>
              </div>
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text/60 text-sm">Analyzed</p>
                <p className="text-2xl font-bold text-text">
                  {papers.filter(p => p.status === 'analyzed' || p.status === 'completed').length}
                </p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text/60 text-sm">Simulations</p>
                <p className="text-2xl font-bold text-text">
                  {papers.filter(p => p.status === 'completed').length}
                </p>
              </div>
              <Play className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-surface rounded-lg shadow-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text/60 text-sm">This Month</p>
                <p className="text-2xl font-bold text-text">
                  {papers.filter(p => {
                    const paperDate = new Date(p.uploadDate)
                    const now = new Date()
                    return paperDate.getMonth() === now.getMonth() && 
                           paperDate.getFullYear() === now.getFullYear()
                  }).length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-accent" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-surface rounded-lg shadow-card p-6 mb-8">
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text/50" />
                <input
                  type="text"
                  placeholder="Search papers, authors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-text/50" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="all">All Status</option>
                <option value="analyzed">Analyzed</option>
                <option value="simulating">Simulating</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Papers Grid */}
        {filteredPapers.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPapers.map((paper) => (
              <div key={paper.paperId} className="bg-surface rounded-lg shadow-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-text mb-2">{paper.title}</h3>
                    <p className="text-text/60 text-sm mb-2">
                      by {paper.authors.join(', ')}
                    </p>
                    <p className="text-text/50 text-xs">
                      Uploaded {new Date(paper.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(paper.status)}`}>
                    {getStatusIcon(paper.status)}
                    <span className="capitalize">{paper.status}</span>
                  </div>
                </div>

                {/* Quick Preview */}
                <div className="mb-4">
                  <MethodologyViewer paper={paper} variant="summary" />
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-3">
                  <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors text-sm">
                    View Analysis
                  </button>
                  {paper.status === 'analyzed' && (
                    <button className="bg-accent text-white px-4 py-2 rounded-md hover:bg-accent/90 transition-colors text-sm">
                      Run Simulation
                    </button>
                  )}
                  {paper.status === 'completed' && (
                    <button className="border border-border px-4 py-2 rounded-md hover:bg-muted transition-colors text-sm">
                      View Report
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-text/30 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-text mb-2">
              {papers.length === 0 ? 'No papers uploaded yet' : 'No papers match your search'}
            </h3>
            <p className="text-text/60 mb-6">
              {papers.length === 0 
                ? 'Upload your first physics research paper to get started with analysis and simulation.'
                : 'Try adjusting your search terms or filters to find what you\'re looking for.'
              }
            </p>
            {papers.length === 0 && (
              <button
                onClick={() => setShowUploader(true)}
                className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-5 h-5" />
                <span>Upload Your First Paper</span>
              </button>
            )}
          </div>
        )}

        {/* Upload Modal */}
        {showUploader && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-text">Upload Research Paper</h2>
                  <button
                    onClick={() => setShowUploader(false)}
                    className="text-text/50 hover:text-text transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <PaperUploader 
                  onUploadComplete={() => setShowUploader(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage