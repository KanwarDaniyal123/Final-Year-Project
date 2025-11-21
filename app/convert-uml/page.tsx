"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, FileCode, Upload, Copy, Check, Download, Sparkles } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Import the API service at the top of the file
import { convertImageToXml } from "@/services/api-service"

export default function ConvertUmlPage() {
  const [image, setImage] = useState<string | null>(null)
  const [xmlOutput, setXmlOutput] = useState("")
  const [isConverting, setIsConverting] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropAreaRef = useRef<HTMLDivElement>(null)

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [copied])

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

  const handleFiles = (files: FileList) => {
    const file = files[0]
    if (!file) return

    // Check if the file is an image
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file",
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setImage(reader.result as string)
      setXmlOutput("") // Clear previous output

      toast({
        title: "Image Uploaded",
        description: "Your UML diagram has been uploaded successfully",
      })
    }
    reader.readAsDataURL(file)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }

  // Update the handleConvert function to use the API service
  const handleConvert = async () => {
    if (!image) return

    setIsConverting(true)

    try {
      // Call the API to convert image to XML
      const response = await convertImageToXml(image)

      if (response.success && response.data) {
        setXmlOutput(response.data.xml)

        toast({
          title: "Conversion Complete",
          description: "UML diagram has been converted to XML",
        })
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to convert image to XML",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error converting image:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsConverting(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlOutput)
    setCopied(true)
    toast({
      title: "Copied to clipboard",
      description: "XML has been copied to your clipboard",
    })
  }

  // This is a simple placeholder function to generate sample XML
  // In a real application, this would be replaced with actual image analysis
  const generateSampleXml = () => {
    return `<?xml version="1.0" encoding="UTF-8"?>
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
  }

  return (
    <div className="container mx-auto py-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Home
          </Link>
          <Link
            href="/xml-to-code"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
          >
            <FileCode className="h-4 w-4 mr-1" />
            XML to Code
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">UML to XML Conversion</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Upload Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Upload className="h-5 w-5 mr-2 text-primary" />
              Upload UML Diagram
            </CardTitle>
            <CardDescription>Upload an image of your UML class diagram</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              ref={dropAreaRef}
              className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center min-h-[400px] cursor-pointer transition-all ${
                isDragging ? "border-primary bg-primary/5" : "hover:border-primary hover:bg-primary/5"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              {image ? (
                <div className="w-full h-full flex flex-col items-center animate-fade-in">
                  <img
                    src={image || "/placeholder.svg"}
                    alt="Uploaded UML Diagram"
                    className="max-w-full max-h-[300px] object-contain mb-4 rounded-md shadow-sm"
                  />
                  <p className="text-sm text-muted-foreground">Click to upload a different image</p>
                </div>
              ) : (
                <div className="flex flex-col items-center animate-fade-in">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse-slow">
                    <Upload className="h-12 w-12 text-primary" />
                  </div>
                  <p className="text-lg font-medium mb-1">Upload UML Diagram</p>
                  <p className="text-sm text-muted-foreground text-center">
                    Drag and drop an image here, or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground mt-4">Supported formats: PNG, JPG, JPEG, GIF</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </div>
            <Button
              onClick={handleConvert}
              disabled={!image || isConverting}
              className="w-full btn-hover-effect gradient-bg text-white border-0"
            >
              {isConverting ? (
                <>
                  <div className="loading-spinner mr-2"></div>
                  Converting...
                </>
              ) : (
                <>
                  Convert to XML
                  <FileCode className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* XML Output Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-primary" />
              XML Output
            </CardTitle>
            <CardDescription>The XML representation of your UML diagram</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Textarea
                value={xmlOutput}
                readOnly
                className="min-h-[400px] font-mono"
                placeholder="XML output will appear here after conversion..."
              />
              {xmlOutput && (
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2 transition-all"
                  onClick={handleCopy}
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
              )}
            </div>
            {xmlOutput && (
              <Button
                variant="default"
                className="w-full mt-4 btn-hover-effect gradient-bg text-white border-0"
                onClick={() => {
                  const blob = new Blob([xmlOutput], { type: "text/xml" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = "uml-diagram.xml"
                  document.body.appendChild(a)
                  a.click()
                  document.body.removeChild(a)
                  URL.revokeObjectURL(url)

                  toast({
                    title: "XML Downloaded",
                    description: "Your XML file has been downloaded",
                  })
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                Download XML
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
