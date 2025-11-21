"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronLeft, Play, Copy, Check, Download, Upload, X, FileText, LayoutTemplate } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Import the API service
import { generateTemplate, type GeneratedTemplate } from "@/services/api-service"

const templateTypes = [
  { value: "mvc", label: "MVC Architecture" },
  { value: "api", label: "REST API" },
  { value: "microservice", label: "Microservice" },
  { value: "crud", label: "CRUD Operations" },
  { value: "repository", label: "Repository Pattern" },
  { value: "factory", label: "Factory Pattern" },
  { value: "observer", label: "Observer Pattern" },
  { value: "singleton", label: "Singleton Pattern" },
]

export default function XmlToTemplatePage() {
  const [xmlInput, setXmlInput] = useState("")
  const [templateType, setTemplateType] = useState("mvc")
  const [generatedTemplate, setGeneratedTemplate] = useState<GeneratedTemplate | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [activeFile, setActiveFile] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropAreaRef = useRef<HTMLDivElement>(null)

  // Add this function near the top of the component
  const checkFlaskHealth = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/health")
      if (response.ok) {
        const data = await response.json()
        console.log("Flask server health:", data)
        return true
      }
    } catch (error) {
      console.error("Flask server health check failed:", error)
    }
    return false
  }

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

  // Update the handleGenerate function
  const handleGenerate = async () => {
    if (!xmlInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter XML before generating template",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedTemplate(null)
    setActiveFile(null)

    try {
      // First check if Flask server is running
      console.log("Checking Flask server health...")
      const isHealthy = await checkFlaskHealth()

      if (!isHealthy) {
        toast({
          title: "Flask Server Unavailable",
          description:
            "Flask server is not responding. Using client-side fallback. Please make sure the Flask server is running on port 5000.",
          variant: "destructive",
        })
        // Don't throw error, let it fall through to use fallback
      }

      console.log("Flask server is healthy, calling template generation API...")
      console.log("Calling Flask API route: /api/generate-template")

      const response = await generateTemplate(xmlInput, templateType)

      console.log("Response from Flask API:", response)

      if (response.success && response.data) {
        setGeneratedTemplate(response.data)

        // Set the first file as active if files exist
        if (response.data.files && response.data.files.length > 0) {
          setActiveFile(response.data.files[0].filename)
        }

        toast({
          title: "Template Generated",
          description: `Generated ${templateTypes.find((t) => t.value === templateType)?.label} template successfully`,
        })
      } else {
        throw new Error(response.error || "Failed to generate template")
      }
    } catch (error) {
      console.error("Error generating template:", error)

      let errorMessage = "An unexpected error occurred"
      if (error instanceof Error) {
        errorMessage = error.message
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    resetCopiedState()

    toast({
      title: "Copied to clipboard",
      description: "Template content has been copied to your clipboard",
    })
  }

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")

    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "File Downloaded",
      description: `${filename} has been downloaded`,
    })
  }

  const handleDownloadAll = () => {
    if (!generatedTemplate) return

    // Download main template content
    handleDownload(`${templateType}-template.txt`, generatedTemplate.content)

    // Download all individual files
    if (generatedTemplate.files) {
      generatedTemplate.files.forEach((file) => {
        handleDownload(file.filename, file.content)
      })
    }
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
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">XML to Template Generation</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <LayoutTemplate className="h-5 w-5 mr-2 text-primary" />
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
              <Textarea
                placeholder="Paste your XML here or drag and drop an XML file..."
                className="min-h-[300px] transition-all focus:border-primary font-mono"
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
              <Select value={templateType} onValueChange={setTemplateType}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select Template Type" />
                </SelectTrigger>
                <SelectContent>
                  {templateTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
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
                    Generate Template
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
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2 text-primary" />
              Generated Template
            </CardTitle>
            <CardDescription>The generated template will appear here</CardDescription>
          </CardHeader>
          <CardContent>
            {generatedTemplate ? (
              <div className="space-y-4">
                {/* Template Info */}
                <div className="bg-muted/50 p-4 rounded-md">
                  <h3 className="font-semibold text-lg">{generatedTemplate.template_type} Template</h3>
                  <p className="text-sm text-muted-foreground mt-1">{generatedTemplate.description}</p>
                </div>

                {/* Template Content */}
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger
                      value="files"
                      disabled={!generatedTemplate.files || generatedTemplate.files.length === 0}
                    >
                      Files ({generatedTemplate.files?.length || 0})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="relative">
                      <pre className="p-4 rounded-md border overflow-auto bg-muted/30 h-[400px] font-mono text-sm">
                        <code>{generatedTemplate.content}</code>
                      </pre>
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="transition-all"
                          onClick={() => handleCopy(generatedTemplate.content)}
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-1" />
                              Copy
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="transition-all"
                          onClick={() => handleDownload(`${templateType}-template.txt`, generatedTemplate.content)}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="files" className="space-y-4">
                    {generatedTemplate.files && generatedTemplate.files.length > 0 ? (
                      <>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {generatedTemplate.files.map((file) => (
                            <Button
                              key={file.filename}
                              variant={activeFile === file.filename ? "default" : "outline"}
                              size="sm"
                              onClick={() => setActiveFile(file.filename)}
                              className="text-xs"
                            >
                              {file.filename}
                            </Button>
                          ))}
                        </div>

                        {activeFile && (
                          <div className="space-y-2">
                            <div className="bg-muted/50 p-2 rounded-md">
                              <p className="text-sm font-medium">{activeFile}</p>
                              <p className="text-xs text-muted-foreground">
                                {generatedTemplate.files.find((f) => f.filename === activeFile)?.description}
                              </p>
                            </div>

                            <div className="relative">
                              <pre className="p-4 rounded-md border overflow-auto bg-muted/30 h-[300px] font-mono text-sm">
                                <code>{generatedTemplate.files.find((f) => f.filename === activeFile)?.content}</code>
                              </pre>
                              <div className="absolute top-2 right-2 flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="transition-all"
                                  onClick={() =>
                                    handleCopy(
                                      generatedTemplate.files.find((f) => f.filename === activeFile)?.content || "",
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
                                      Copy
                                    </>
                                  )}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="transition-all"
                                  onClick={() =>
                                    handleDownload(
                                      activeFile,
                                      generatedTemplate.files.find((f) => f.filename === activeFile)?.content || "",
                                    )
                                  }
                                >
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No individual files generated for this template</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                <Button
                  className="w-full mt-4 btn-hover-effect gradient-bg text-white border-0"
                  onClick={handleDownloadAll}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download All Files
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <LayoutTemplate className="h-16 w-16 mb-4 opacity-20" />
                <p>Generated template will appear here after generation</p>
                <p className="text-sm mt-2">Select a template type and click "Generate Template" to start</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
