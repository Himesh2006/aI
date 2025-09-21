'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Brain, Target, Settings, Zap, TrendingUp, FileText, Loader2, CheckCircle, AlertCircle, Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface AnalysisStage {
  id: string
  name: string
  description: string
  icon: any
  status: 'pending' | 'in_progress' | 'completed' | 'error'
  result?: any
}

interface AnalysisData {
  problemUnderstanding?: string
  requirements?: { question: string; answer: string }[]
  solutionRefinement?: string
  technicalFeasibility?: string
  marketResearch?: string
  finalReport?: string
}

export default function MBAAI() {
  const [idea, setIdea] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentStage, setCurrentStage] = useState(0)
  const [analysisData, setAnalysisData] = useState<AnalysisData>({})
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [currentAgentName, setCurrentAgentName] = useState('')
  const [agentProgress, setAgentProgress] = useState('')
  const reportRef = useRef<HTMLDivElement>(null)

  // PDF generation function
  const generatePDF = async () => {
    if (!reportRef.current) return

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save('mba-ai-analysis-report.pdf')
    } catch (error) {
      console.error('Error generating PDF:', error)
    }
  }

  const stages: AnalysisStage[] = [
    {
      id: 'problem_understanding',
      name: 'Problem Understanding',
      description: 'Analyzing your business idea and understanding the core concept',
      icon: Brain,
      status: 'pending'
    },
    {
      id: 'requirements_gathering',
      name: 'Requirements Gathering',
      description: 'Identifying key requirements and asking clarifying questions',
      icon: Target,
      status: 'pending'
    },
    {
      id: 'solution_refinement',
      name: 'Solution Refinement',
      description: 'Refining the solution based on your requirements',
      icon: Settings,
      status: 'pending'
    },
    {
      id: 'technical_feasibility',
      name: 'Technical Feasibility',
      description: 'Assessing technical viability and implementation requirements',
      icon: Zap,
      status: 'pending'
    },
    {
      id: 'market_research',
      name: 'Market Research',
      description: 'Conducting market analysis and risk assessment',
      icon: TrendingUp,
      status: 'pending'
    },
    {
      id: 'final_report',
      name: 'Final Report',
      description: 'Generating comprehensive analysis report',
      icon: FileText,
      status: 'pending'
    }
  ]

  const startAnalysis = async () => {
    if (!idea.trim()) return

    setIsAnalyzing(true)
    setAnalysisData({})
    setCurrentAgentName('')
    setAgentProgress('')
    
    // Reset all stages
    const updatedStages = stages.map(stage => ({ ...stage, status: 'pending' as const }))
    
    try {
      // Stage 1: Problem Understanding
      setCurrentStage(0)
      setCurrentAgentName('Problem Understanding Agent')
      setAgentProgress('Analyzing your business concept and identifying core problems...')
      updatedStages[0].status = 'in_progress'
      const problemResult = await analyzeProblem(idea)
      updatedStages[0].status = 'completed'
      updatedStages[0].result = problemResult
      setAnalysisData(prev => ({ ...prev, problemUnderstanding: problemResult }))

      // Stage 2: Requirements Gathering
      setCurrentStage(1)
      setCurrentAgentName('Requirements Gathering Agent')
      setAgentProgress('Generating critical questions to clarify your requirements...')
      updatedStages[1].status = 'in_progress'
      const requirements = await gatherRequirements(problemResult)
      updatedStages[1].status = 'completed'
      updatedStages[1].result = requirements
      setAnalysisData(prev => ({ ...prev, requirements }))

      // Stop here and wait for user input
      setCurrentAgentName('')
      setAgentProgress('')
      setIsAnalyzing(false)

    } catch (error) {
      console.error('Analysis failed:', error)
      updatedStages[currentStage].status = 'error'
      setCurrentAgentName('')
      setAgentProgress('')
      setIsAnalyzing(false)
    }
  }

  const continueAnalysis = async () => {
    if (!analysisData.requirements) return

    setIsAnalyzing(true)
    setCurrentAgentName('')
    setAgentProgress('')
    
    const updatedStages = stages.map(stage => ({ ...stage, status: 'pending' as const }))
    updatedStages[0].status = 'completed'
    updatedStages[1].status = 'completed'
    
    try {
      // Stage 3: Solution Refinement
      setCurrentStage(2)
      setCurrentAgentName('Solution Refinement Agent')
      setAgentProgress('Refining your solution with enhanced features and strategy...')
      updatedStages[2].status = 'in_progress'
      const refinement = await refineSolution(analysisData.problemUnderstanding || '', analysisData.requirements)
      updatedStages[2].status = 'completed'
      updatedStages[2].result = refinement
      setAnalysisData(prev => ({ ...prev, solutionRefinement: refinement }))

      // Stage 4: Technical Feasibility
      setCurrentStage(3)
      setCurrentAgentName('Technical Feasibility Agent')
      setAgentProgress('Assessing technical viability and implementation requirements...')
      updatedStages[3].status = 'in_progress'
      const feasibility = await assessTechnicalFeasibility(refinement)
      updatedStages[3].status = 'completed'
      updatedStages[3].result = feasibility
      setAnalysisData(prev => ({ ...prev, technicalFeasibility: feasibility }))

      // Stage 5: Market Research
      setCurrentStage(4)
      setCurrentAgentName('Market Research Agent')
      setAgentProgress('Conducting comprehensive market analysis and research...')
      updatedStages[4].status = 'in_progress'
      const research = await conductMarketAnalysis(refinement, feasibility)
      updatedStages[4].status = 'completed'
      updatedStages[4].result = research
      setAnalysisData(prev => ({ ...prev, marketResearch: research }))

      // Stage 6: Final Report
      setCurrentStage(5)
      setCurrentAgentName('Final Report Agent')
      setAgentProgress('Generating comprehensive business analysis report...')
      updatedStages[5].status = 'in_progress'
      
      // Fix: Pass the updated analysis data instead of the old one
      const currentAnalysisData = {
        problemUnderstanding: analysisData.problemUnderstanding,
        requirements: analysisData.requirements,
        solutionRefinement: refinement,
        technicalFeasibility: feasibility,
        marketResearch: research
      }
      const finalReport = await generateFinalReport(currentAnalysisData)
      updatedStages[5].status = 'completed'
      updatedStages[5].result = finalReport
      setAnalysisData(prev => ({ ...prev, finalReport }))

      // Clear agent info when complete
      setCurrentAgentName('')
      setAgentProgress('')

    } catch (error) {
      console.error('Analysis failed:', error)
      updatedStages[currentStage].status = 'error'
      setCurrentAgentName('')
      setAgentProgress('')
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Real API calls to the backend endpoints
  const analyzeProblem = async (idea: string): Promise<string> => {
    const response = await fetch('/api/agents/problem-understanding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userPrompt: idea })
    })
    
    if (!response.ok) {
      throw new Error('Failed to analyze problem')
    }
    
    const data = await response.json()
    return data.analysis
  }

  const gatherRequirements = async (problemAnalysis: string): Promise<{ question: string; answer: string }[]> => {
    const response = await fetch('/api/agents/requirements-gathering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userPrompt: idea,
        problemUnderstanding: problemAnalysis 
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to gather requirements')
    }
    
    const data = await response.json()
    return data.questions.map((q: any) => ({ ...q, answer: '' }))
  }

  const refineSolution = async (problemAnalysis: string, requirements: any[]): Promise<string> => {
    const response = await fetch('/api/agents/solution-refinement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userPrompt: idea,
        problemUnderstanding: problemAnalysis,
        requirements: requirements 
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to refine solution')
    }
    
    const data = await response.json()
    return data.refinedSolution
  }

  const assessTechnicalFeasibility = async (solution: string): Promise<string> => {
    const response = await fetch('/api/agents/technical-feasibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userPrompt: idea,
        problemUnderstanding: analysisData.problemUnderstanding || '',
        requirements: analysisData.requirements || [],
        refinedSolution: solution 
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to assess technical feasibility')
    }
    
    const data = await response.json()
    return data.feasibility
  }

  const conductMarketAnalysis = async (solution: string, feasibility: string): Promise<string> => {
    const response = await fetch('/api/agents/market-research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userPrompt: idea,
        problemUnderstanding: analysisData.problemUnderstanding || '',
        requirements: analysisData.requirements || [],
        refinedSolution: solution,
        technicalFeasibility: feasibility 
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to conduct market analysis')
    }
    
    const data = await response.json()
    return data.marketResearch
  }

  const generateFinalReport = async (data: AnalysisData): Promise<string> => {
    const response = await fetch('/api/agents/final-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userPrompt: idea,
        problemUnderstanding: data.problemUnderstanding,
        requirements: data.requirements,
        solutionRefinement: data.solutionRefinement,
        technicalFeasibility: data.technicalFeasibility,
        marketResearch: data.marketResearch 
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to generate final report')
    }
    
    const result = await response.json()
    return result.finalReport
  }

  const getStageStatusIcon = (status: AnalysisStage['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'in_progress':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 py-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            MBA AI - Business Idea Analyzer
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Transform your business ideas into comprehensive analysis through our multi-stage AI-powered evaluation process
          </p>
        </div>

        {/* Input Section */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-blue-600" />
              Your Business Idea
            </CardTitle>
            <CardDescription>
              Describe your business idea, concept, or half-baked solution for comprehensive analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Enter your business idea here... Be as detailed as possible to get the best analysis."
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              className="min-h-[120px] resize-none"
              disabled={isAnalyzing}
            />
            <Button 
              onClick={startAnalysis} 
              disabled={!idea.trim() || isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Start Analysis'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Progress Tracking */}
        {isAnalyzing || analysisData.problemUnderstanding ? (
          <Card className="shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-6 h-6 text-blue-600" />
                    Analysis Progress
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Track your business idea through each stage of AI analysis
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {Math.round((currentStage + 1) * (100 / stages.length))}%
                  </div>
                  <div className="text-sm text-gray-500">Complete</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Enhanced Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Analysis Progress</span>
                  <span>{currentStage + 1} of {stages.length} stages</span>
                </div>
                <Progress value={(currentStage + 1) * (100 / stages.length)} className="h-3" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Started</span>
                  <span>{stages[currentStage]?.name}</span>
                  <span>Complete</span>
                </div>
              </div>
              
              {/* Enhanced Stage Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stages.map((stage, index) => (
                  <Card 
                    key={stage.id} 
                    className={cn(
                      "transition-all duration-500 transform hover:scale-105",
                      stage.status === 'completed' && "border-green-200 bg-gradient-to-br from-green-50 to-green-100 shadow-md",
                      stage.status === 'in_progress' && "border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg ring-2 ring-blue-200",
                      stage.status === 'error' && "border-red-200 bg-gradient-to-br from-red-50 to-red-100 shadow-md",
                      stage.status === 'pending' && "border-gray-200 bg-gray-50"
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {getStageStatusIcon(stage.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className={cn(
                            "font-semibold text-sm flex items-center gap-2",
                            stage.status === 'in_progress' && "text-blue-700",
                            stage.status === 'completed' && "text-green-700",
                            stage.status === 'error' && "text-red-700"
                          )}>
                            <stage.icon className={cn(
                              "w-4 h-4",
                              stage.status === 'in_progress' && "animate-pulse",
                              stage.status === 'completed' && "text-green-600",
                              stage.status === 'error' && "text-red-600"
                            )} />
                            {stage.name}
                          </h3>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            {stage.description}
                          </p>
                          <div className="flex items-center justify-between mt-3">
                            {stage.status === 'completed' && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                                Completed
                              </Badge>
                            )}
                            {stage.status === 'in_progress' && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                                In Progress
                              </Badge>
                            )}
                            {stage.status === 'error' && (
                              <Badge variant="secondary" className="bg-red-100 text-red-800 text-xs">
                                Error
                              </Badge>
                            )}
                            {stage.status === 'pending' && (
                              <Badge variant="outline" className="text-xs">
                                Pending
                              </Badge>
                            )}
                            <span className="text-xs text-gray-400">#{index + 1}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Real-time Agent Processing Display */}
              {isAnalyzing && currentAgentName && (
                <Card className="border-gradient-to-r border-blue-300 from-blue-100 to-purple-100 bg-gradient-to-r from-blue-50 to-purple-50 shadow-lg">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                          <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-20"></div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-blue-900 text-lg">{currentAgentName}</h4>
                          <p className="text-sm text-blue-700 font-medium">{agentProgress}</p>
                        </div>
                      </div>
                      
                      {/* Animated progress bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Processing Stage {currentStage + 1}</span>
                          <span>{Math.round((currentStage + 1) * (100 / stages.length))}%</span>
                        </div>
                        <div className="relative">
                          <Progress value={(currentStage + 1) * (100 / stages.length)} className="h-2" />
                          <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse opacity-70"></div>
                        </div>
                      </div>
                      
                      {/* Agent status indicators */}
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span>AI Agent actively analyzing your business concept</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Current Stage Details (Fallback) */}
              {isAnalyzing && !currentAgentName && (
                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                      <div>
                        <h4 className="font-medium text-blue-900">Currently Processing</h4>
                        <p className="text-sm text-blue-700">
                          {stages[currentStage]?.name} - {stages[currentStage]?.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        ) : null}

        {/* Results Section */}
        {analysisData.problemUnderstanding && (
          <Card className="shadow-lg overflow-hidden" ref={reportRef}>
            <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <FileText className="w-7 h-7 text-purple-600" />
                    Analysis Results
                  </CardTitle>
                  <CardDescription className="mt-2 text-base">
                    Comprehensive analysis of your business idea across multiple dimensions
                  </CardDescription>
                </div>
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">6</div>
                      <div className="text-xs text-gray-500">Stages</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">100%</div>
                      <div className="text-xs text-gray-500">Complete</div>
                    </div>
                  </div>
                  <Button 
                    onClick={generatePDF}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 w-full md:w-auto"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF Report
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <Tabs defaultValue="problem_understanding" className="w-full">
                <TabsList className="grid w-full grid-cols-6 h-auto p-1 bg-gray-100 rounded-lg">
                  {stages.map((stage, index) => (
                    <TabsTrigger 
                      key={stage.id} 
                      value={stage.id} 
                      className="text-xs p-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md transition-all"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <stage.icon className="w-4 h-4" />
                        <span className="font-medium">{stage.name.split(' ')[0]}</span>
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                <TabsContent value="problem_understanding" className="mt-6">
                  <Card className="border-l-4 border-l-blue-500">
                    <CardHeader className="bg-blue-50">
                      <CardTitle className="flex items-center gap-2 text-blue-800">
                        <Brain className="w-5 h-5" />
                        Problem Understanding
                      </CardTitle>
                      <CardDescription className="text-blue-600">
                        AI analysis of your core business concept and value proposition
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="prose prose-sm max-w-none">
                        <div className="bg-white p-4 rounded-lg border border-gray-200">
                          <p className="text-gray-700 leading-relaxed">
                            {analysisData.problemUnderstanding}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="requirements_gathering" className="mt-6">
                  <Card className="border-l-4 border-l-green-500">
                    <CardHeader className="bg-green-50">
                      <CardTitle className="flex items-center gap-2 text-green-800">
                        <Target className="w-5 h-5" />
                        Requirements Gathering
                      </CardTitle>
                      <CardDescription className="text-green-600">
                        Key questions and requirements identified for your solution
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {analysisData.requirements?.map((req, index) => (
                          <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-medium">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-sm text-gray-800">{req.question}</p>
                                <div className="mt-2">
                                  <Textarea
                                    placeholder="Type your answer here..."
                                    value={req.answer || ''}
                                    onChange={(e) => {
                                      const newRequirements = [...(analysisData.requirements || [])];
                                      newRequirements[index] = { ...newRequirements[index], answer: e.target.value };
                                      setAnalysisData(prev => ({ ...prev, requirements: newRequirements }));
                                    }}
                                    className="min-h-[80px] text-sm"
                                    disabled={isAnalyzing}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {analysisData.requirements && analysisData.requirements.length > 0 && (
                          <div className="flex justify-end mt-4">
                            <Button 
                              onClick={continueAnalysis}
                              disabled={isAnalyzing || analysisData.requirements.some(req => !req.answer?.trim())}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {isAnalyzing ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                'Continue to Solution Refinement'
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="solution_refinement" className="mt-6">
                  <Card className="border-l-4 border-l-purple-500">
                    <CardHeader className="bg-purple-50">
                      <CardTitle className="flex items-center gap-2 text-purple-800">
                        <Settings className="w-5 h-5" />
                        Solution Refinement
                      </CardTitle>
                      <CardDescription className="text-purple-600">
                        Enhanced solution design based on your requirements
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <p className="text-gray-700 leading-relaxed">
                          {analysisData.solutionRefinement}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="technical_feasibility" className="mt-6">
                  <Card className="border-l-4 border-l-orange-500">
                    <CardHeader className="bg-orange-50">
                      <CardTitle className="flex items-center gap-2 text-orange-800">
                        <Zap className="w-5 h-5" />
                        Technical Feasibility
                      </CardTitle>
                      <CardDescription className="text-orange-600">
                        Technical assessment and implementation requirements
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <p className="text-gray-700 leading-relaxed">
                          {analysisData.technicalFeasibility}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="market_research" className="mt-6">
                  <Card className="border-l-4 border-l-red-500">
                    <CardHeader className="bg-red-50">
                      <CardTitle className="flex items-center gap-2 text-red-800">
                        <TrendingUp className="w-5 h-5" />
                        Market Research
                      </CardTitle>
                      <CardDescription className="text-red-600">
                        Market analysis, competition, and risk assessment
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <p className="text-gray-700 leading-relaxed">
                          {analysisData.marketResearch}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="final_report" className="mt-6">
                  <Card className="border-l-4 border-l-indigo-500">
                    <CardHeader className="bg-indigo-50">
                      <CardTitle className="flex items-center gap-2 text-indigo-800">
                        <FileText className="w-5 h-5" />
                        Final Report
                      </CardTitle>
                      <CardDescription className="text-indigo-600">
                        Comprehensive business analysis and recommendations
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                        <div className="prose prose-sm max-w-none">
                          <div className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                            {analysisData.finalReport}
                          </div>
                        </div>
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                        <Button 
                          onClick={generatePDF}
                          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download Full Report (PDF)
                        </Button>
                        <Button 
                          variant="outline"
                          className="border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          Export as Text
                        </Button>
                      </div>
                      
                      {/* Report Summary */}
                      <div className="mt-6 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200">
                        <h4 className="font-semibold text-indigo-800 mb-2">Report Summary</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="text-center">
                            <div className="text-lg font-bold text-indigo-600">6</div>
                            <div className="text-gray-600">Analysis Stages</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">100%</div>
                            <div className="text-gray-600">Complete</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-600">AI</div>
                            <div className="text-gray-600">Powered Analysis</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}