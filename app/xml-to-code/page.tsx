"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ChevronLeft,
  Play,
  Copy,
  Check,
  Download,
  Code,
  Sparkles,
  FileCode,
  Upload,
  X,
  FileText,
  LayoutTemplate,
  TrendingUp,
} from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Import the API service
import { convertXmlToCode } from "@/services/api-service"

const programmingLanguages = [
  { value: "java", label: "Java" },
  { value: "python", label: "Python" },
  { value: "csharp", label: "C#" },
  { value: "typescript", label: "TypeScript" },
  { value: "php", label: "PHP" },
]

export default function XmlToCodePage() {
  const [xmlInput, setXmlInput] = useState("")
  const [language, setLanguage] = useState("java")
  const [generatedCode, setGeneratedCode] = useState<Record<string, string>>({})
  const [markdownOutput, setMarkdownOutput] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeClass, setActiveClass] = useState<string | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [viewMode, setViewMode] = useState<"code" | "markdown">("code")
  const [isDarkMode, setIsDarkMode] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropAreaRef = useRef<HTMLDivElement>(null)

  // Check for dark mode
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark")
    setIsDarkMode(isDark)

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "class") {
          const isDark = document.documentElement.classList.contains("dark")
          setIsDarkMode(isDark)
        }
      })
    })

    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [])

  // Reset copied state after 2 seconds
  const resetCopiedState = () => {
    setTimeout(() => setCopied(false), 2000)
  }

  // Handle drag events
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(true)
    }

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files)
      }
    }

    const dropArea = dropAreaRef.current
    if (dropArea) {
      dropArea.addEventListener("dragover", handleDragOver)
      dropArea.addEventListener("dragleave", handleDragLeave)
      dropArea.addEventListener("drop", handleDrop)

      return () => {
        dropArea.removeEventListener("dragover", handleDragOver)
        dropArea.removeEventListener("dragleave", handleDragLeave)
        dropArea.removeEventListener("drop", handleDrop)
      }
    }
  }, [])

  // Update the handleGenerate function to ensure it's calling the Flask route
  // and add a console log to verify the API call

  const handleGenerate = async () => {
    if (!xmlInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter XML before generating code",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedCode({})
    setMarkdownOutput("")
    setActiveClass(null)

    try {
      // Log that we're calling the Flask API route
      console.log("Calling Flask API route: /api/xml-to-code")

      // Call the API to convert XML to code
      // This calls the convertXmlToCode function which makes a request to the Flask backend
      const response = await convertXmlToCode(xmlInput, language)

      console.log("Response from Flask API:", response)

      if (response.success && response.data) {
        setGeneratedCode(response.data.code)
        setMarkdownOutput(response.data.markdown)

        // Set the first class as active
        const firstClassId = Object.keys(response.data.code)[0]
        if (firstClassId) {
          setActiveClass(firstClassId)
        }

        toast({
          title: "Code Generated",
          description: `Generated ${programmingLanguages.find((l) => l.value === language)?.label} code successfully`,
        })
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to generate code",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error generating code:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    resetCopiedState()

    toast({
      title: "Copied to clipboard",
      description: "Code has been copied to your clipboard",
    })
  }

  const handleDownload = (className: string, code: string) => {
    const blob = new Blob([code], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    const extension =
      language === "python"
        ? "py"
        : language === "csharp"
          ? "cs"
          : language === "typescript"
            ? "ts"
            : language === "php"
              ? "php"
              : "java"

    a.href = url
    a.download = `${className}.${extension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Code Downloaded",
      description: `${className}.${extension} has been downloaded`,
    })
  }

  const handleDownloadAll = () => {
    Object.entries(generatedCode).forEach(([classId, code]) => {
      // Extract class name from the code or use the ID
      let className = classId
      if (language === "java" || language === "csharp" || language === "typescript") {
        const match = code.match(/class\s+(\w+)/)
        if (match && match[1]) {
          className = match[1]
        }
      } else if (language === "python") {
        const match = code.match(/class\s+(\w+)/)
        if (match && match[1]) {
          className = match[1]
        }
      } else if (language === "php") {
        const match = code.match(/class\s+(\w+)/)
        if (match && match[1]) {
          className = match[1]
        }
      }

      handleDownload(className, code)
    })
  }

  const loadSampleXml = () => {
    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
<ClassDiagram>
  <Classes>
    <Class id="class-1" name="User" x="100" y="50" width="200" height="150">
      <Attributes>
        <Attribute>id: int</Attribute>
        <Attribute>username: String</Attribute>
        <Attribute>email: String</Attribute>
      </Attributes>
      <Methods>
        <Method>login(): boolean</Method>
        <Method>logout(): void</Method>
        <Method>updateProfile(data: ProfileData): boolean</Method>
      </Methods>
    </Class>
    <Class id="class-2" name="Order" x="400" y="50" width="200" height="150">
      <Attributes>
        <Attribute>id: int</Attribute>
        <Attribute>userId: int</Attribute>
        <Attribute>orderDate: Date</Attribute>
        <Attribute>totalAmount: double</Attribute>
      </Attributes>
      <Methods>
        <Method>calculateTotal(): double</Method>
        <Method>addItem(item: OrderItem): void</Method>
        <Method>removeItem(itemId: int): boolean</Method>
      </Methods>
    </Class>
  </Classes>
  <Relationships>
    <Relationship id="rel-1" type="association" from="class-1" to="class-2" />
  </Relationships>
</ClassDiagram>`

    setXmlInput(sampleXml)
    setUploadedFileName(null)

    toast({
      title: "Sample XML Loaded",
      description: "A sample XML has been loaded into the editor",
    })
  }

  // Handle file processing
  const handleFiles = (files: FileList) => {
    const file = files[0]
    if (!file) return

    // Check if the file is an XML file
    if (!file.name.endsWith(".xml")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an XML file",
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setXmlInput(content)
      setUploadedFileName(file.name)

      toast({
        title: "File Uploaded",
        description: `${file.name} has been loaded successfully`,
      })
    }

    reader.onerror = () => {
      toast({
        title: "Error",
        description: "Failed to read the file",
        variant: "destructive",
      })
    }

    reader.readAsText(file)
  }

  // Handle file upload via input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }

  // Trigger file input click
  const triggerFileUpload = () => {
    fileInputRef.current?.click()
  }

  // Clear uploaded file
  const clearUploadedFile = () => {
    setXmlInput("")
    setUploadedFileName(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }

    toast({
      title: "Cleared",
      description: "XML input has been cleared",
    })
  }

  // Function to render markdown content
  const renderMarkdown = (markdown: string) => {
    // Simple markdown rendering for code blocks
    return (
      <div className="markdown-content">
        {markdown.split("\n\n").map((block, index) => {
          if (block.startsWith("### ")) {
            // Heading
            return (
              <h3 key={index} className="text-xl font-bold mt-6 mb-2">
                {block.replace("### ", "")}
              </h3>
            )
          } else if (block.startsWith("```") && block.endsWith("```")) {
            // Code block
            const language = block.split("\n")[0].replace("```", "").trim()
            const code = block.split("\n").slice(1, -1).join("\n")

            return (
              <div key={index} className="my-4">
                <div className="bg-muted text-xs px-2 py-1 rounded-t-md border border-b-0">{language}</div>
                <pre
                  className={`p-4 rounded-b-md border overflow-auto bg-muted/30 ${isDarkMode ? "text-white" : "text-black"}`}
                >
                  <code>{code}</code>
                </pre>
              </div>
            )
          } else {
            // Regular paragraph
            return (
              <p key={index} className="my-2">
                {block}
              </p>
            )
          }
        })}
      </div>
    )
  }

  const handleEvaluateCode = () => {
    if (!xmlInput.trim() || Object.keys(generatedCode).length === 0) {
      toast({
        title: "Error",
        description: "Please generate code first before evaluation",
        variant: "destructive",
      })
      return
    }

    const combinedCode = Object.entries(generatedCode)
      .map(([classId, code]) => `// ${classId}\n${code}`)
      .join("\n\n" + "=".repeat(50) + "\n\n")

    const params = new URLSearchParams({
      data: encodeURIComponent(
        JSON.stringify({
          xml: xmlInput,
          code: combinedCode,
          language: language,
        }),
      ),
    })

    window.location.href = `/code-evaluation?${params.toString()}`
  }

  return (
    <div className="container mx-auto py-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <Link
          href="/"
          className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">XML to Code Conversion</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileCode className="h-5 w-5 mr-2 text-primary" />
              XML Input
            </CardTitle>
            <CardDescription>Enter your XML representation of a class diagram</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File upload area */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <Button variant="outline" size="sm" onClick={triggerFileUpload} className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload XML File
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xml" className="hidden" />

                {uploadedFileName && (
                  <div className="ml-4 flex items-center gap-2 bg-muted px-3 py-1 rounded-md text-sm">
                    <span className="truncate max-w-[200px]">{uploadedFileName}</span>
                    <button
                      onClick={clearUploadedFile}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <Button variant="ghost" size="sm" onClick={loadSampleXml} className="text-xs">
                Load Sample XML
              </Button>
            </div>

            {/* Drag and drop area */}
            <div
              ref={dropAreaRef}
              className={`relative border-2 border-dashed rounded-md transition-all ${
                isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/20"
              }`}
            >
              {/* XML Input with basic styling */}
              <Textarea
                placeholder="Paste your XML here or drag and drop an XML file..."
                className="min-h-[400px] transition-all focus:border-primary font-mono"
                value={xmlInput}
                onChange={(e) => setXmlInput(e.target.value)}
              />

              {isDragging && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-md">
                  <div className="text-center">
                    <Upload className="h-12 w-12 mx-auto mb-2 text-primary animate-bounce-slow" />
                    <p className="text-lg font-medium">Drop XML file here</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  {programmingLanguages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleGenerate}
                disabled={!xmlInput.trim() || isGenerating}
                className="flex-1 btn-hover-effect gradient-bg text-white border-0"
              >
                {isGenerating ? (
                  <>
                    <div className="loading-spinner mr-2"></div>
                    Calling Flask API...
                  </>
                ) : (
                  <>
                    Generate Code
                    <Play className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Output Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-primary" />
                Generated Code
              </CardTitle>
              {Object.keys(generatedCode).length > 0 && (
                <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "code" | "markdown")}>
                  <TabsList>
                    <TabsTrigger value="code" className="flex items-center gap-1">
                      <Code className="h-4 w-4" />
                      Code
                    </TabsTrigger>
                    <TabsTrigger value="markdown" className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      Markdown
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              )}
            </div>
            <CardDescription>The generated code will appear here</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(generatedCode).length > 0 ? (
              <div className="space-y-4">
                {viewMode === "code" ? (
                  <>
                    <div className="relative">
                      <pre
                        className={`p-4 rounded-md border overflow-auto bg-muted/30 h-[500px] font-mono text-sm ${isDarkMode ? "text-white" : "text-black"}`}
                      >
                        <code>
                          {Object.entries(generatedCode)
                            .map(([classId, code]) => `// ${classId}\n${code}`)
                            .join("\n\n" + "=".repeat(50) + "\n\n")}
                        </code>
                      </pre>
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="transition-all"
                          onClick={() =>
                            handleCopy(
                              Object.entries(generatedCode)
                                .map(([classId, code]) => `// ${classId}\n${code}`)
                                .join("\n\n" + "=".repeat(50) + "\n\n"),
                            )
                          }
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-1" />
                              Copy All
                            </>
                          )}
                        </Button>
                        <Button variant="outline" size="sm" className="transition-all" onClick={handleDownloadAll}>
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1 btn-hover-effect gradient-bg text-white border-0"
                        onClick={handleEvaluateCode}
                      >
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Evaluate Code Quality
                      </Button>
                      <Link href="/xml-to-template" className="flex-1">
                        <Button variant="outline" className="w-full">
                          <LayoutTemplate className="mr-2 h-4 w-4" />
                          Generate Template
                        </Button>
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="border rounded-md p-4 bg-card min-h-[400px] overflow-auto">
                    {renderMarkdown(markdownOutput)}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Code className="h-16 w-16 mb-4 opacity-20" />
                <p>Generated code will appear here after conversion</p>
                <p className="text-sm mt-2">Select a language and click "Generate Code" to start</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
