"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import NextLink from "next/link"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Download,
  Plus,
  Trash2,
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  Palette,
  Type,
  Square,
  Sparkles,
  FileCode,
  Code,
} from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ToastAction } from "@/components/ui/toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Import the API service at the top of the file
import { convertXmlToCode } from "@/services/api-service"

// Types for our diagram elements
type ClassElement = {
  id: string
  x: number
  y: number
  width: number
  height: number
  name: string
  attributes: string[]
  methods: string[]
  selected: boolean
  color: string
  fontFamily: string
  borderStyle: string
}

type Relationship = {
  id: string
  from: string
  to: string
  type: "inheritance" | "association" | "aggregation" | "composition"
  selected: boolean
  color: string
  lineStyle: "solid" | "dashed" | "dotted"
}

// Helper function to calculate line path between two classes
const calculateLinePath = (fromClass: ClassElement, toClass: ClassElement) => {
  // Calculate center points of each class
  const fromCenterX = fromClass.x + fromClass.width / 2
  const fromCenterY = fromClass.y + fromClass.height / 2
  const toCenterX = toClass.x + toClass.width / 2
  const toCenterY = toClass.y + toClass.height / 2

  // Calculate the angle between the two centers
  const angle = Math.atan2(toCenterY - fromCenterY, toCenterX - fromCenterX)

  // Calculate the points where the line should start and end (at the borders of the classes)
  // This ensures the line doesn't overlap with the class boxes
  const fromBorderX = fromClass.x + fromClass.width / 2 + (Math.cos(angle) * fromClass.width) / 2
  const fromBorderY = fromClass.y + fromClass.height / 2 + (Math.sin(angle) * fromClass.height) / 2
  const toBorderX = toClass.x + toClass.width / 2 - (Math.cos(angle) * toClass.width) / 2
  const toBorderY = toClass.y + toClass.height / 2 - (Math.sin(angle) * toClass.height) / 2

  return { fromX: fromBorderX, fromY: fromBorderY, toX: toBorderX, toY: toBorderY }
}

// Color options for classes
const colorOptions = [
  { value: "default", label: "Default" },
  { value: "purple", label: "Purple" },
  { value: "pink", label: "Pink" },
  { value: "teal", label: "Teal" },
  { value: "blue", label: "Blue" },
  { value: "green", label: "Green" },
  { value: "orange", label: "Orange" },
  { value: "red", label: "Red" },
  { value: "yellow", label: "Yellow" },
]

// Font options
const fontOptions = [
  { value: "sans", label: "Sans-serif" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Monospace" },
  { value: "cursive", label: "Cursive" },
  { value: "fantasy", label: "Fantasy" },
]

// Border style options
const borderStyleOptions = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
]

// Line style options
const lineStyleOptions = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
]

export default function ClassDiagramTool() {
  const [classes, setClasses] = useState<ClassElement[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [selectedTool, setSelectedTool] = useState<"select" | "class" | "relationship">("select")
  const [relationshipType, setRelationshipType] = useState<
    "inheritance" | "association" | "aggregation" | "composition"
  >("association")
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [fromClass, setFromClass] = useState<string | null>(null)
  const [xmlOutput, setXmlOutput] = useState<string>("")
  const [newClassName, setNewClassName] = useState("")
  const [newAttribute, setNewAttribute] = useState("")
  const [newMethod, setNewMethod] = useState("")
  const [canvasSize] = useState({ width: 800, height: 600 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [selectedColor, setSelectedColor] = useState("default")
  const [selectedFont, setSelectedFont] = useState("sans")
  const [selectedBorderStyle, setSelectedBorderStyle] = useState("solid")
  const [selectedLineStyle, setSelectedLineStyle] = useState<"solid" | "dashed" | "dotted">("solid")
  const [relationshipColor, setRelationshipColor] = useState("default")
  const canvasRef = useRef<HTMLDivElement>(null)
  const [xmlInput, setXmlInput] = useState<string>("")

  // Function to add a new class
  const addClass = (x: number, y: number) => {
    const newClass: ClassElement = {
      id: `class-${Date.now()}`,
      x,
      y,
      width: 200,
      height: 150,
      name: "NewClass",
      attributes: [],
      methods: [],
      selected: false,
      color: selectedColor,
      fontFamily: selectedFont,
      borderStyle: selectedBorderStyle,
    }
    setClasses((prevClasses) => [...prevClasses, newClass])
    setSelectedElement(newClass.id)
    setNewClassName("NewClass")

    // Show toast notification
    toast({
      title: "Class Added",
      description: "New class has been added to the diagram",
    })
  }

  // Function to update class position
  const updateClassPosition = (id: string, x: number, y: number) => {
    setClasses(classes.map((c) => (c.id === id ? { ...c, x, y } : c)))
  }

  // Function to select an element
  const selectElement = (id: string, type: "class" | "relationship") => {
    if (type === "class") {
      setClasses(classes.map((c) => ({ ...c, selected: c.id === id })))
      setRelationships(relationships.map((r) => ({ ...r, selected: false })))
      setSelectedElement(id)
      const selectedClass = classes.find((c) => c.id === id)
      if (selectedClass) {
        setNewClassName(selectedClass.name)
        setSelectedColor(selectedClass.color)
        setSelectedFont(selectedClass.fontFamily)
        setSelectedBorderStyle(selectedClass.borderStyle)
      }
    } else {
      setRelationships(relationships.map((r) => ({ ...r, selected: r.id === id })))
      setClasses(classes.map((c) => ({ ...c, selected: false })))
      setSelectedElement(id)
      const selectedRel = relationships.find((r) => r.id === id)
      if (selectedRel) {
        setRelationshipColor(selectedRel.color)
        setSelectedLineStyle(selectedRel.lineStyle)
      }
    }
  }

  // Function to start creating a relationship
  const startRelationship = (fromId: string) => {
    setFromClass(fromId)

    // Show toast notification
    toast({
      title: "Creating Relationship",
      description: "Select another class to complete the relationship",
    })
  }

  // Function to complete a relationship
  const completeRelationship = (toId: string) => {
    if (fromClass && fromClass !== toId) {
      const newRelationship: Relationship = {
        id: `rel-${Date.now()}`,
        from: fromClass,
        to: toId,
        type: relationshipType,
        selected: false,
        color: relationshipColor,
        lineStyle: selectedLineStyle,
      }
      setRelationships([...relationships, newRelationship])
      setFromClass(null)

      // Show toast notification
      toast({
        title: "Relationship Created",
        description: `New ${relationshipType} relationship has been added`,
      })
    }
  }

  // Function to handle canvas click
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (selectedTool === "class") {
      addClass(x, y)
    } else if (selectedTool === "select") {
      // Deselect if clicking on empty canvas
      setClasses(classes.map((c) => ({ ...c, selected: false })))
      setRelationships(relationships.map((r) => ({ ...r, selected: false })))
      setSelectedElement(null)
    }
  }

  // Function to handle class click
  const handleClassClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent event bubbling

    if (selectedTool === "select") {
      selectElement(id, "class")
    } else if (selectedTool === "relationship" && fromClass === null) {
      startRelationship(id)
    } else if (selectedTool === "relationship" && fromClass !== null) {
      completeRelationship(id)
    }
  }

  // Function to handle mouse down on class for dragging
  const handleClassMouseDown = (id: string, e: React.MouseEvent) => {
    if (selectedTool !== "select") return

    e.stopPropagation()
    e.preventDefault()

    const classObj = classes.find((c) => c.id === id)
    if (!classObj) return

    selectElement(id, "class")
    setIsDragging(true)

    // Calculate offset from mouse position to class top-left corner
    const rect = (e.target as HTMLElement).getBoundingClientRect()
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  // Function to handle mouse move for dragging
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedElement || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - dragOffset.x
    const y = e.clientY - rect.top - dragOffset.y

    updateClassPosition(selectedElement, x, y)
  }

  // Function to handle mouse up to end dragging
  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Add event listeners for mouse move and up
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false)
    }

    window.addEventListener("mouseup", handleGlobalMouseUp)

    return () => {
      window.removeEventListener("mouseup", handleGlobalMouseUp)
    }
  }, [])

  // Function to handle relationship click
  const handleRelationshipClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent event bubbling

    if (selectedTool === "select") {
      selectElement(id, "relationship")
    }
  }

  // Function to delete selected element
  const deleteSelected = () => {
    if (!selectedElement) return

    if (selectedElement.startsWith("class")) {
      setClasses(classes.filter((c) => c.id !== selectedElement))
      // Also delete any relationships connected to this class
      setRelationships(relationships.filter((r) => r.from !== selectedElement && r.to !== selectedElement))

      toast({
        title: "Class Deleted",
        description: "Class and its relationships have been removed",
      })
    } else if (selectedElement.startsWith("rel")) {
      setRelationships(relationships.filter((r) => r.id !== selectedElement))

      toast({
        title: "Relationship Deleted",
        description: "Relationship has been removed",
      })
    }

    setSelectedElement(null)
  }

  // Function to update class name
  const updateClassName = () => {
    if (!selectedElement || !selectedElement.startsWith("class")) return

    setClasses(classes.map((c) => (c.id === selectedElement ? { ...c, name: newClassName } : c)))

    toast({
      title: "Class Updated",
      description: "Class name has been updated",
    })
  }

  // Function to update class color
  const updateClassColor = (color: string) => {
    if (!selectedElement || !selectedElement.startsWith("class")) return

    setSelectedColor(color)
    setClasses(classes.map((c) => (c.id === selectedElement ? { ...c, color } : c)))

    toast({
      title: "Class Updated",
      description: "Class color has been updated",
    })
  }

  // Function to update class font
  const updateClassFont = (font: string) => {
    if (!selectedElement || !selectedElement.startsWith("class")) return

    setSelectedFont(font)
    setClasses(classes.map((c) => (c.id === selectedElement ? { ...c, fontFamily: font } : c)))

    toast({
      title: "Class Updated",
      description: "Class font has been updated",
    })
  }

  // Function to update class border style
  const updateClassBorderStyle = (style: string) => {
    if (!selectedElement || !selectedElement.startsWith("class")) return

    setSelectedBorderStyle(style)
    setClasses(classes.map((c) => (c.id === selectedElement ? { ...c, borderStyle: style } : c)))

    toast({
      title: "Class Updated",
      description: "Class border style has been updated",
    })
  }

  // Function to update relationship color
  const updateRelationshipColor = (color: string) => {
    if (!selectedElement || !selectedElement.startsWith("rel")) return

    setRelationshipColor(color)
    setRelationships(relationships.map((r) => (r.id === selectedElement ? { ...r, color } : r)))

    toast({
      title: "Relationship Updated",
      description: "Relationship color has been updated",
    })
  }

  // Function to update relationship line style
  const updateRelationshipLineStyle = (style: "solid" | "dashed" | "dotted") => {
    if (!selectedElement || !selectedElement.startsWith("rel")) return

    setSelectedLineStyle(style)
    setRelationships(relationships.map((r) => (r.id === selectedElement ? { ...r, lineStyle: style } : r)))

    toast({
      title: "Relationship Updated",
      description: "Relationship line style has been updated",
    })
  }

  // Function to add attribute to selected class
  const addAttribute = () => {
    if (!selectedElement || !selectedElement.startsWith("class") || !newAttribute) return

    setClasses(
      classes.map((c) => (c.id === selectedElement ? { ...c, attributes: [...c.attributes, newAttribute] } : c)),
    )
    setNewAttribute("")

    toast({
      title: "Attribute Added",
      description: `Attribute "${newAttribute}" has been added`,
    })
  }

  // Function to add method to selected class
  const addMethod = () => {
    if (!selectedElement || !selectedElement.startsWith("class") || !newMethod) return

    setClasses(classes.map((c) => (c.id === selectedElement ? { ...c, methods: [...c.methods, newMethod] } : c)))
    setNewMethod("")

    toast({
      title: "Method Added",
      description: `Method "${newMethod}" has been added`,
    })
  }

  // Function to convert diagram to XML
  const convertToXML = () => {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xml += "<ClassDiagram>\n"

    // Add classes to XML
    xml += "  <Classes>\n"
    classes.forEach((c) => {
      xml += `    <Class id="${c.id}" name="${c.name}" x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" color="${c.color}" fontFamily="${c.fontFamily}" borderStyle="${c.borderStyle}">\n`

      if (c.attributes.length > 0) {
        xml += "      <Attributes>\n"
        c.attributes.forEach((attr) => {
          xml += `        <Attribute>${attr}</Attribute>\n`
        })
        xml += "      </Attributes>\n"
      }

      if (c.methods.length > 0) {
        xml += "      <Methods>\n"
        c.methods.forEach((method) => {
          xml += `        <Method>${method}</Method>\n`
        })
        xml += "      </Methods>\n"
      }

      xml += "    </Class>\n"
    })
    xml += "  </Classes>\n"

    // Add relationships to XML
    if (relationships.length > 0) {
      xml += "  <Relationships>\n"
      relationships.forEach((r) => {
        xml += `    <Relationship id="${r.id}" type="${r.type}" from="${r.from}" to="${r.to}" color="${r.color}" lineStyle="${r.lineStyle}" />\n`
      })
      xml += "  </Relationships>\n"
    }

    xml += "</ClassDiagram>"

    setXmlOutput(xml)
    toast({
      title: "XML Generated",
      description: "Your class diagram has been converted to XML",
      action: <ToastAction altText="Download">Download</ToastAction>,
    })
  }

  // Function to download XML
  const downloadXML = () => {
    if (!xmlOutput) {
      convertToXML()
    }

    const blob = new Blob([xmlOutput], { type: "text/xml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "class-diagram.xml"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "XML Downloaded",
      description: "Your XML file has been downloaded",
    })
  }

  // Function to render a class on the canvas
  const renderClass = (classObj: ClassElement) => {
    const headerHeight = 30
    const attributesHeight = classObj.attributes.length * 20
    const methodsHeight = classObj.methods.length * 20
    const totalHeight = Math.max(classObj.height, headerHeight + attributesHeight + methodsHeight + 20)

    // Determine class color styling
    let colorClass = ""
    if (classObj.color !== "default") {
      colorClass = `class-color-${classObj.color}`
    }

    // Determine border style
    let borderStyle = "border"
    if (classObj.borderStyle === "dashed") {
      borderStyle = "border border-dashed"
    } else if (classObj.borderStyle === "dotted") {
      borderStyle = "border border-dotted"
    } else if (classObj.borderStyle === "double") {
      borderStyle = "border-2"
    }

    return (
      <div
        key={classObj.id}
        className={`absolute bg-background ${borderStyle} ${
          classObj.selected ? "border-primary border-2" : "border-slate-500"
        } rounded-md shadow-sm class-box ${classObj.selected ? "selected" : ""} transition-shadow ${colorClass} font-${classObj.fontFamily} animate-fade-in`}
        style={{
          left: `${classObj.x}px`,
          top: `${classObj.y}px`,
          width: `${classObj.width}px`,
          height: `${totalHeight}px`,
          cursor: selectedTool === "select" ? "move" : "pointer",
          zIndex: classObj.selected ? 10 : 5,
        }}
        onClick={(e) => handleClassClick(classObj.id, e)}
        onMouseDown={(e) => handleClassMouseDown(classObj.id, e)}
      >
        {/* Class name header */}
        <div
          className={`w-full h-[30px] ${
            classObj.selected ? "bg-primary/10" : "bg-muted"
          } border-b flex items-center justify-center font-bold rounded-t-md transition-colors`}
        >
          {classObj.name}
        </div>

        {/* Attributes section */}
        <div className="p-2">
          {classObj.attributes.map((attr, i) => (
            <div key={`attr-${i}`} className="text-sm">
              - {attr}
            </div>
          ))}
        </div>

        {/* Divider */}
        {classObj.attributes.length > 0 && <hr className="mx-2" />}

        {/* Methods section */}
        <div className="p-2">
          {classObj.methods.map((method, i) => (
            <div key={`method-${i}`} className="text-sm">
              + {method}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Function to render relationships
  const renderRelationship = (rel: Relationship) => {
    const fromClass = classes.find((c) => c.id === rel.from)
    const toClass = classes.find((c) => c.id === rel.to)

    if (!fromClass || !toClass) return null

    // Calculate line path to avoid overlapping with classes
    const path = calculateLinePath(fromClass, toClass)

    // Determine line style
    let strokeDasharray = ""
    if (rel.lineStyle === "dashed") {
      strokeDasharray = "5,5"
    } else if (rel.lineStyle === "dotted") {
      strokeDasharray = "2,2"
    }

    // Determine line color
    let strokeColor = rel.selected ? "hsl(var(--primary))" : "#64748b"
    if (rel.color !== "default") {
      if (rel.color === "purple") strokeColor = "hsl(var(--primary))"
      if (rel.color === "pink") strokeColor = "hsl(var(--secondary))"
      if (rel.color === "teal") strokeColor = "hsl(var(--accent))"
      if (rel.color === "blue") strokeColor = "hsl(210, 100%, 50%)"
      if (rel.color === "green") strokeColor = "hsl(142, 71%, 45%)"
      if (rel.color === "orange") strokeColor = "hsl(24, 100%, 50%)"
      if (rel.color === "red") strokeColor = "hsl(0, 100%, 50%)"
      if (rel.color === "yellow") strokeColor = "hsl(48, 100%, 50%)"
    }

    return (
      <svg key={rel.id} className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
        <line
          x1={path.fromX}
          y1={path.fromY}
          x2={path.toX}
          y2={path.toY}
          stroke={strokeColor}
          strokeWidth={rel.selected ? 2 : 1}
          strokeDasharray={strokeDasharray}
          markerEnd={`url(#${rel.type})`}
          className="relationship-line transition-all"
        />
        {/* Clickable overlay for the line */}
        <line
          x1={path.fromX}
          y1={path.fromY}
          x2={path.toX}
          y2={path.toY}
          stroke="transparent"
          strokeWidth={10}
          className="pointer-events-auto cursor-pointer"
          onClick={(e) => handleRelationshipClick(rel.id, e)}
        />

        {/* Markers for different relationship types */}
        <defs>
          <marker id="inheritance" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="white" stroke={strokeColor} />
          </marker>
          <marker id="association" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10" fill="none" stroke={strokeColor} />
          </marker>
          <marker id="aggregation" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 5 L 5 0 L 10 5 L 5 10 z" fill="white" stroke={strokeColor} />
          </marker>
          <marker id="composition" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 5 L 5 0 L 10 5 L 5 10 z" fill={strokeColor} stroke={strokeColor} />
          </marker>
        </defs>
      </svg>
    )
  }

  // Add this function near the other functions in the component
  const handleGenerateCode = async () => {
    // First, convert the diagram to XML if it hasn't been done yet
    if (!xmlOutput) {
      convertToXML()
    }

    // Use the current XML output or generate it
    const currentXml =
      xmlOutput ||
      (() => {
        convertToXML()
        return xmlOutput
      })()

    if (!currentXml) {
      toast({
        title: "Error",
        description: "Please create a diagram first before generating code",
        variant: "destructive",
      })
      return
    }

    // Show loading toast
    toast({
      title: "Generating Code",
      description: "Processing your diagram...",
    })

    try {
      // Call the API to convert XML to code
      const response = await convertXmlToCode(currentXml, "java") // Default to Java

      if (response.success && response.data) {
        // Encode the data to be passed in the URL
        const encodedData = encodeURIComponent(
          JSON.stringify({
            markdown: response.data.markdown,
            code: response.data.code,
            xml: currentXml,
            language: "java",
            showEvaluation: true, // Flag to show evaluation button
          }),
        )

        // Redirect to the generate-from-diagram page with the data
        window.location.href = `/generate-from-diagram?data=${encodedData}`
      } else {
        // Show error toast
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
        description: "An unexpected error occurred while generating code",
        variant: "destructive",
      })
    }
  }

  // Update the handleGenerateCodeFromXml function similarly
  const handleGenerateCodeFromXml = async () => {
    if (!xmlInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter XML before generating code",
        variant: "destructive",
      })
      return
    }

    // Show loading toast
    toast({
      title: "Generating Code",
      description: "Processing your XML...",
    })

    try {
      // Call the API to convert XML to code
      const response = await convertXmlToCode(xmlInput, "java") // Default to Java

      if (response.success && response.data) {
        // Encode the data to be passed in the URL
        const encodedData = encodeURIComponent(
          JSON.stringify({
            markdown: response.data.markdown,
            code: response.data.code,
            xml: xmlInput,
          }),
        )

        // Redirect to the generate-from-diagram page with the data
        window.location.href = `/generate-from-diagram?data=${encodedData}`
      } else {
        // Show error toast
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
        description: "An unexpected error occurred while generating code",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="container mx-auto py-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <div className="flex items-center">
          <NextLink
            href="/"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Home
          </NextLink>
          <NextLink
            href="/xml-to-code"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <FileCode className="h-4 w-4 mr-1" />
            XML to Code
          </NextLink>
        </div>
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">Class Diagram Drawing Tool</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left sidebar - Tools */}
        <div className="lg:col-span-1">
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-primary" />
                Tools
              </CardTitle>
              <CardDescription>Select a tool to use</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={selectedTool === "select" ? "default" : "outline"}
                  onClick={() => setSelectedTool("select")}
                  className="flex flex-col items-center justify-center h-20 btn-hover-effect"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                    <path d="m13 13 6 6" />
                  </svg>
                  <span className="mt-2 text-xs">Select</span>
                </Button>
                <Button
                  variant={selectedTool === "class" ? "default" : "outline"}
                  onClick={() => setSelectedTool("class")}
                  className="flex flex-col items-center justify-center h-20 btn-hover-effect"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <line x1="3" x2="21" y1="9" y2="9" />
                    <line x1="3" x2="21" y1="15" y2="15" />
                  </svg>
                  <span className="mt-2 text-xs">Class</span>
                </Button>
                <Button
                  variant={selectedTool === "relationship" ? "default" : "outline"}
                  onClick={() => setSelectedTool("relationship")}
                  className="flex flex-col items-center justify-center h-20 btn-hover-effect"
                >
                  <ArrowRight size={24} />
                  <span className="mt-2 text-xs">Relation</span>
                </Button>
              </div>

              {selectedTool === "relationship" && (
                <div className="space-y-2 animate-fade-in">
                  <Label>Relationship Type</Label>
                  <Select value={relationshipType} onValueChange={(value: any) => setRelationshipType(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inheritance">Inheritance</SelectItem>
                      <SelectItem value="association">Association</SelectItem>
                      <SelectItem value="aggregation">Aggregation</SelectItem>
                      <SelectItem value="composition">Composition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedElement && (
                <Button variant="destructive" onClick={deleteSelected} className="w-full btn-hover-effect">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Selected
                </Button>
              )}

              <div className="pt-4 border-t">
                <Button onClick={convertToXML} className="w-full btn-hover-effect" variant="default">
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  Convert to XML
                </Button>
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleGenerateCode}
                  className="w-full btn-hover-effect bg-secondary hover:bg-secondary/90 text-white"
                >
                  <Code className="mr-2 h-4 w-4" />
                  Generate Code from Diagram
                </Button>
              </div>

              {xmlOutput && (
                <Button onClick={downloadXML} variant="outline" className="w-full btn-hover-effect">
                  <Download className="mr-2 h-4 w-4" />
                  Download XML
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Properties panel for selected class */}
          {selectedElement && selectedElement.startsWith("class") && (
            <Card className="mt-4 animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Square className="h-5 w-5 mr-2 text-primary" />
                  Class Properties
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="className">Class Name</Label>
                  <div className="flex space-x-2">
                    <Input id="className" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} />
                    <Button onClick={updateClassName} size="sm" className="btn-hover-effect">
                      Update
                    </Button>
                  </div>
                </div>

                {/* Class styling options */}
                <div className="space-y-2">
                  <Label className="flex items-center">
                    <Palette className="h-4 w-4 mr-1" />
                    Color
                  </Label>
                  <Select value={selectedColor} onValueChange={updateClassColor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      {colorOptions.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <div className="flex items-center">
                            <div
                              className={`w-4 h-4 rounded-full mr-2 class-color-${color.value === "default" ? "purple" : color.value}`}
                            ></div>
                            {color.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center">
                    <Type className="h-4 w-4 mr-1" />
                    Font
                  </Label>
                  <Select value={selectedFont} onValueChange={updateClassFont}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select font" />
                    </SelectTrigger>
                    <SelectContent>
                      {fontOptions.map((font) => (
                        <SelectItem key={font.value} value={font.value} className={`font-${font.value}`}>
                          {font.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Border Style</Label>
                  <Select value={selectedBorderStyle} onValueChange={updateClassBorderStyle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select border style" />
                    </SelectTrigger>
                    <SelectContent>
                      {borderStyleOptions.map((style) => (
                        <SelectItem key={style.value} value={style.value}>
                          {style.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="attributes">Attributes</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="attributes"
                      value={newAttribute}
                      onChange={(e) => setNewAttribute(e.target.value)}
                      placeholder="e.g. name: String"
                    />
                    <Button onClick={addAttribute} size="sm" className="btn-hover-effect">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <ScrollArea className="h-20 border rounded-md p-2">
                    <ul className="space-y-1">
                      {classes
                        .find((c) => c.id === selectedElement)
                        ?.attributes.map((attr, i) => (
                          <li key={i} className="text-sm">
                            - {attr}
                          </li>
                        ))}
                    </ul>
                  </ScrollArea>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="methods">Methods</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="methods"
                      value={newMethod}
                      onChange={(e) => setNewMethod(e.target.value)}
                      placeholder="e.g. getName(): String"
                    />
                    <Button onClick={addMethod} size="sm" className="btn-hover-effect">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <ScrollArea className="h-20 border rounded-md p-2">
                    <ul className="space-y-1">
                      {classes
                        .find((c) => c.id === selectedElement)
                        ?.methods.map((method, i) => (
                          <li key={i} className="text-sm">
                            + {method}
                          </li>
                        ))}
                    </ul>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Properties panel for selected relationship */}
          {selectedElement && selectedElement.startsWith("rel") && (
            <Card className="mt-4 animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ArrowRight className="h-5 w-5 mr-2 text-primary" />
                  Relationship Properties
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center">
                    <Palette className="h-4 w-4 mr-1" />
                    Line Color
                  </Label>
                  <Select value={relationshipColor} onValueChange={updateRelationshipColor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      {colorOptions.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <div className="flex items-center">
                            <div
                              className={`w-4 h-4 rounded-full mr-2 class-color-${color.value === "default" ? "purple" : color.value}`}
                            ></div>
                            {color.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Line Style</Label>
                  <Select value={selectedLineStyle} onValueChange={updateRelationshipLineStyle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select line style" />
                    </SelectTrigger>
                    <SelectContent>
                      {lineStyleOptions.map((style) => (
                        <SelectItem key={style.value} value={style.value}>
                          {style.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main content - Drawing canvas and XML output */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="diagram">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="diagram">Diagram</TabsTrigger>
              <TabsTrigger value="xml">XML Output</TabsTrigger>
            </TabsList>

            <TabsContent value="diagram" className="border rounded-md animate-fade-in">
              <div
                ref={canvasRef}
                className="w-full h-[600px] bg-muted/30 relative overflow-hidden"
                style={{ cursor: selectedTool === "class" ? "crosshair" : "default" }}
                onClick={handleCanvasClick}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onDragOver={(e) => {
                  e.preventDefault()
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  if (!canvasRef.current) return

                  const id = e.dataTransfer.getData("text/plain")
                  const rect = canvasRef.current.getBoundingClientRect()
                  const x = e.clientX - rect.left
                  const y = e.clientY - rect.top
                  updateClassPosition(id, x, y)
                }}
              >
                {/* Render relationships first so they appear behind classes */}
                {relationships.map(renderRelationship)}
                {classes.map(renderClass)}

                {/* Status indicator */}
                <div className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-md text-sm border shadow-sm animate-fade-in">
                  {selectedTool === "select" && "Select and edit elements"}
                  {selectedTool === "class" && "Click to add a new class"}
                  {selectedTool === "relationship" && !fromClass && "Select first class for relationship"}
                  {selectedTool === "relationship" && fromClass && "Select second class to complete relationship"}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="xml" className="animate-fade-in">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileCode className="h-5 w-5 mr-2 text-primary" />
                    XML Output & Input
                  </CardTitle>
                  <CardDescription>View, edit, or paste XML for your class diagram</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="output" className="mb-4">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="output">Diagram XML</TabsTrigger>
                      <TabsTrigger value="input">Paste XML</TabsTrigger>
                    </TabsList>

                    <TabsContent value="output">
                      <Textarea value={xmlOutput} readOnly className="font-mono h-[500px]" />
                      {xmlOutput && (
                        <div className="flex gap-2 mt-4">
                          <Button
                            variant="outline"
                            className="flex-1 btn-hover-effect"
                            onClick={() => {
                              navigator.clipboard.writeText(xmlOutput)
                              toast({
                                title: "Copied to clipboard",
                                description: "XML has been copied to your clipboard",
                              })
                            }}
                          >
                            Copy to Clipboard
                          </Button>
                          <Button variant="default" className="flex-1 btn-hover-effect" onClick={downloadXML}>
                            <Download className="mr-2 h-4 w-4" />
                            Download XML
                          </Button>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="input">
                      <Textarea
                        value={xmlInput}
                        onChange={(e) => setXmlInput(e.target.value)}
                        placeholder="Paste your XML here to generate code directly..."
                        className="font-mono h-[500px]"
                      />
                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="outline"
                          className="flex-1 btn-hover-effect"
                          onClick={() => {
                            setXmlInput("")
                            toast({
                              title: "Cleared",
                              description: "XML input has been cleared",
                            })
                          }}
                        >
                          Clear Input
                        </Button>
                        <Button
                          variant="default"
                          className="flex-1 btn-hover-effect bg-secondary hover:bg-secondary/90 text-white"
                          onClick={handleGenerateCodeFromXml}
                        >
                          <Code className="mr-2 h-4 w-4" />
                          Generate Code from XML
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
