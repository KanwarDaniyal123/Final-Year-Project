"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Code,
  Shield,
  Zap,
  Eye,
  Settings,
  FileText,
  Download,
  Loader2,
} from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Import the API service
import { evaluateCode, type CodeEvaluation } from "@/services/api-service"

export default function CodeEvaluationPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [evaluation, setEvaluation] = useState<CodeEvaluation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [xml, setXml] = useState("")
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("")

  useEffect(() => {
    const xmlParam = searchParams.get("xml")
    const codeParam = searchParams.get("code")
    const languageParam = searchParams.get("language")

    if (xmlParam && codeParam && languageParam) {
      setXml(decodeURIComponent(xmlParam))
      setCode(decodeURIComponent(codeParam))
      setLanguage(languageParam)
      evaluateCodeData(decodeURIComponent(xmlParam), decodeURIComponent(codeParam), languageParam)
    } else {
      // Check if we're coming from the generated code page
      const dataParam = searchParams.get("data")
      if (dataParam) {
        try {
          const decodedData = JSON.parse(decodeURIComponent(dataParam))
          if (decodedData.xml && decodedData.code && decodedData.language) {
            setXml(decodedData.xml)
            setCode(decodedData.code)
            setLanguage(decodedData.language)
            evaluateCodeData(decodedData.xml, decodedData.code, decodedData.language)
          } else {
            router.push("/")
          }
        } catch (error) {
          console.error("Error parsing data parameter:", error)
          router.push("/")
        }
      } else {
        router.push("/")
      }
    }
  }, [searchParams, router])

  const evaluateCodeData = async (xmlData: string, codeData: string, lang: string) => {
    setIsLoading(true)
    setError("")

    try {
      console.log("Calling Flask API route: /api/evaluate-code")

      const response = await evaluateCode(xmlData, codeData, lang)

      console.log("Response from Flask API:", response)

      if (response.success && response.data) {
        setEvaluation(response.data)
      } else {
        setError(response.error || "Failed to evaluate code")
      }
    } catch (err) {
      setError("An unexpected error occurred during evaluation")
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score: number): string => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBgColor = (score: number): string => {
    if (score >= 80) return "bg-green-100"
    if (score >= 60) return "bg-yellow-100"
    return "bg-red-100"
  }

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />
    if (score >= 60) return <AlertTriangle className="w-5 h-5 text-yellow-600" />
    return <XCircle className="w-5 h-5 text-red-600" />
  }

  const downloadReport = () => {
    if (!evaluation) return

    const report = `
Code Evaluation Report
=====================

Overall Score: ${evaluation.score}/100
Accuracy: ${evaluation.accuracy}%

Metrics:
--------
Complexity: ${evaluation.metrics.complexity}/100
Maintainability: ${evaluation.metrics.maintainability}/100
Readability: ${evaluation.metrics.readability}/100
Performance: ${evaluation.metrics.performance}/100
Security: ${evaluation.metrics.security}/100

Details:
--------
Total Classes: ${evaluation.details.total_classes}
Total Methods: ${evaluation.details.total_methods}
Total Lines: ${evaluation.details.total_lines}
Code Coverage: ${evaluation.details.code_coverage}%
Best Practices Score: ${evaluation.details.best_practices_score}/100

Feedback:
---------
${evaluation.feedback}

Suggestions:
-----------
${evaluation.suggestions.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Critical Issues:
---------------
${evaluation.issues.critical.map((issue, i) => `${i + 1}. ${issue}`).join("\n")}

Warnings:
---------
${evaluation.issues.warnings.map((warning, i) => `${i + 1}. ${warning}`).join("\n")}
    `

    const blob = new Blob([report], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `code-evaluation-report.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Report Downloaded",
      description: "Evaluation report has been downloaded",
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Evaluating Your Code</h2>
          <p className="text-gray-600">
            Our AI is analyzing your generated code for quality, accuracy, and best practices...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Evaluation Failed</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/xml-to-code">
            <Button>Try Again</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!evaluation) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Link
              href="/generate-from-diagram"
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Generated Code
            </Link>
            <Link
              href="/xml-to-code"
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Code Generator
            </Link>
            <ThemeToggle />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Code Evaluation Report</h1>
            <p className="text-xl text-gray-600">Comprehensive analysis of your generated {language} code</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto space-y-8">
          {/* Overall Score Section */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  {getScoreIcon(evaluation.score)}
                  Overall Quality Score
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className={`text-6xl font-bold mb-4 ${getScoreColor(evaluation.score)}`}>
                  {evaluation.score}
                  <span className="text-2xl">/100</span>
                </div>
                <Progress value={evaluation.score} className="mb-4" />
                <Badge
                  variant={evaluation.score >= 80 ? "default" : evaluation.score >= 60 ? "secondary" : "destructive"}
                >
                  {evaluation.score >= 80 ? "Excellent" : evaluation.score >= 60 ? "Good" : "Needs Improvement"}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Code Accuracy
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-6xl font-bold mb-4 text-blue-600">
                  {evaluation.accuracy}
                  <span className="text-2xl">%</span>
                </div>
                <Progress value={evaluation.accuracy} className="mb-4" />
                <p className="text-gray-600">Accuracy of generated code against XML specification</p>
              </CardContent>
            </Card>
          </div>

          {/* Metrics Section */}
          <Card>
            <CardHeader>
              <CardTitle>Quality Metrics</CardTitle>
              <CardDescription>Detailed breakdown of code quality aspects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-5 gap-6">
                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getScoreBgColor(evaluation.metrics.complexity)}`}
                  >
                    <Settings className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Complexity</h3>
                  <div className={`text-2xl font-bold ${getScoreColor(evaluation.metrics.complexity)}`}>
                    {evaluation.metrics.complexity}
                  </div>
                  <Progress value={evaluation.metrics.complexity} className="mt-2" />
                </div>

                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getScoreBgColor(evaluation.metrics.maintainability)}`}
                  >
                    <Code className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Maintainability</h3>
                  <div className={`text-2xl font-bold ${getScoreColor(evaluation.metrics.maintainability)}`}>
                    {evaluation.metrics.maintainability}
                  </div>
                  <Progress value={evaluation.metrics.maintainability} className="mt-2" />
                </div>

                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getScoreBgColor(evaluation.metrics.readability)}`}
                  >
                    <Eye className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Readability</h3>
                  <div className={`text-2xl font-bold ${getScoreColor(evaluation.metrics.readability)}`}>
                    {evaluation.metrics.readability}
                  </div>
                  <Progress value={evaluation.metrics.readability} className="mt-2" />
                </div>

                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getScoreBgColor(evaluation.metrics.performance)}`}
                  >
                    <Zap className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Performance</h3>
                  <div className={`text-2xl font-bold ${getScoreColor(evaluation.metrics.performance)}`}>
                    {evaluation.metrics.performance}
                  </div>
                  <Progress value={evaluation.metrics.performance} className="mt-2" />
                </div>

                <div className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getScoreBgColor(evaluation.metrics.security)}`}
                  >
                    <Shield className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Security</h3>
                  <div className={`text-2xl font-bold ${getScoreColor(evaluation.metrics.security)}`}>
                    {evaluation.metrics.security}
                  </div>
                  <Progress value={evaluation.metrics.security} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Details and Issues */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Code Statistics</CardTitle>
                <CardDescription>Detailed analysis of your generated code</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{evaluation.details.total_classes}</div>
                    <div className="text-sm text-gray-600">Total Classes</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{evaluation.details.total_methods}</div>
                    <div className="text-sm text-gray-600">Total Methods</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{evaluation.details.total_lines}</div>
                    <div className="text-sm text-gray-600">Lines of Code</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{evaluation.details.code_coverage}%</div>
                    <div className="text-sm text-gray-600">Coverage</div>
                  </div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-3xl font-bold text-gray-700">{evaluation.details.best_practices_score}/100</div>
                  <div className="text-sm text-gray-600">Best Practices Score</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Issues & Recommendations</CardTitle>
                <CardDescription>Areas that need attention</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="critical" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="critical">Critical ({evaluation.issues.critical.length})</TabsTrigger>
                    <TabsTrigger value="warnings">Warnings ({evaluation.issues.warnings.length})</TabsTrigger>
                    <TabsTrigger value="suggestions">Tips ({evaluation.issues.suggestions.length})</TabsTrigger>
                  </TabsList>
                  <TabsContent value="critical" className="space-y-2">
                    {evaluation.issues.critical.length > 0 ? (
                      evaluation.issues.critical.map((issue, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2 p-2 bg-red-50 rounded border-l-4 border-red-500"
                        >
                          <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-red-700">{issue}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-4">No critical issues found!</p>
                    )}
                  </TabsContent>
                  <TabsContent value="warnings" className="space-y-2">
                    {evaluation.issues.warnings.length > 0 ? (
                      evaluation.issues.warnings.map((warning, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2 p-2 bg-yellow-50 rounded border-l-4 border-yellow-500"
                        >
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-yellow-700">{warning}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-4">No warnings found!</p>
                    )}
                  </TabsContent>
                  <TabsContent value="suggestions" className="space-y-2">
                    {evaluation.issues.suggestions.length > 0 ? (
                      evaluation.issues.suggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2 p-2 bg-blue-50 rounded border-l-4 border-blue-500"
                        >
                          <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-blue-700">{suggestion}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-4">No additional suggestions!</p>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Feedback Section */}
          <Card>
            <CardHeader>
              <CardTitle>AI Feedback</CardTitle>
              <CardDescription>Detailed analysis and recommendations from our AI evaluator</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-6 rounded-lg mb-4">
                <p className="text-gray-700 leading-relaxed">{evaluation.feedback}</p>
              </div>

              {evaluation.suggestions.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Key Recommendations:</h3>
                  <ul className="space-y-2">
                    {evaluation.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <Button onClick={downloadReport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
            <Link href="/xml-to-code">
              <Button>
                <FileText className="w-4 h-4 mr-2" />
                Generate More Code
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
