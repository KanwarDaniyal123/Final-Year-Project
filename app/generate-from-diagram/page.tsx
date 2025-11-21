"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronLeft, Copy, Check, Download, Code, Sparkles, FileCode, TrendingUp } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

// Types for our diagram elements (same as in draw-diagram page)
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

type DiagramData = {
  classes: ClassElement[]
  relationships: Relationship[]
}

const programmingLanguages = [
  { value: "java", label: "Java" },
  { value: "python", label: "Python" },
  { value: "csharp", label: "C#" },
  { value: "typescript", label: "TypeScript" },
  { value: "php", label: "PHP" },
]

export default function GenerateFromDiagramPage() {
  const [diagramData, setDiagramData] = useState<DiagramData | null>(null)
  const [language, setLanguage] = useState("java")
  const [generatedCode, setGeneratedCode] = useState<Record<string, string>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<string>("")
  // Update the state to include markdown
  const [markdownCode, setMarkdownCode] = useState<Record<string, string>>({})

  // Parse the diagram data from the URL
  // Update the useEffect that parses the diagram data
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const encodedData = searchParams.get("data")

    if (encodedData) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(encodedData))

        // Check if the data is from the API or from the diagram
        if (decodedData.markdown && decodedData.code) {
          // Data is from the API
          setGeneratedCode(decodedData.code)
          setMarkdownCode({ markdown: decodedData.markdown })

          // Set the first class as active tab
          const firstClassId = Object.keys(decodedData.code)[0]
          setActiveTab(firstClassId)
          setDiagramData({
            classes: Object.keys(decodedData.code).map((key) => ({ id: key, name: key }) as any),
            relationships: [],
          })
        } else {
          // Data is from the diagram
          setDiagramData(decodedData)

          // Generate code automatically when data is loaded
          generateCode(decodedData, language)
        }
      } catch (error) {
        console.error("Error parsing diagram data:", error)
        toast({
          title: "Error",
          description: "Failed to parse diagram data",
          variant: "destructive",
        })
      }
    }
  }, [])

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [copied])

  // Set the active tab when classes are loaded
  useEffect(() => {
    if (diagramData?.classes && diagramData.classes.length > 0) {
      setActiveTab(diagramData.classes[0].id)
    }
  }, [diagramData])

  const generateCode = (data: DiagramData, lang: string) => {
    setIsGenerating(true)

    // Create a map of class IDs to their objects for easier relationship lookup
    const classMap = new Map<string, ClassElement>()
    data.classes.forEach((cls) => {
      classMap.set(cls.id, cls)
    })

    // Generate code for each class
    const codeMap: Record<string, string> = {}

    data.classes.forEach((cls) => {
      // Find relationships for this class
      const relationships = data.relationships.filter((rel) => rel.from === cls.id || rel.to === cls.id)

      codeMap[cls.id] = generateClassCode(cls, relationships, classMap, lang)
    })

    setGeneratedCode(codeMap)
    setIsGenerating(false)

    toast({
      title: "Code Generated",
      description: `Generated ${programmingLanguages.find((l) => l.value === lang)?.label} code for ${data.classes.length} classes`,
    })
  }

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    if (diagramData) {
      generateCode(diagramData, newLanguage)
    }
  }

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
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
    // Create a zip file with all classes
    // For simplicity, we'll just download them one by one
    Object.entries(generatedCode).forEach(([classId, code]) => {
      const className = diagramData?.classes.find((c) => c.id === classId)?.name || "Class"
      handleDownload(className, code)
    })
  }

  const handleEvaluateCode = () => {
    // Combine all generated code into one string
    const allCode = Object.values(generatedCode).join("\n\n")

    const params = new URLSearchParams({
      data: encodeURIComponent(
        JSON.stringify({
          code: allCode,
          language: language,
          classes: diagramData?.classes.length || 0,
          methods: diagramData?.classes.reduce((total, cls) => total + cls.methods.length, 0) || 0,
        }),
      ),
    })
    window.location.href = `/code-evaluation?${params.toString()}`
  }

  // Function to generate code for a class based on the selected language
  const generateClassCode = (
    cls: ClassElement,
    relationships: Relationship[],
    classMap: Map<string, ClassElement>,
    lang: string,
  ): string => {
    const className = cls.name
    const attributes = cls.attributes
    const methods = cls.methods

    // Find inheritance relationships
    const parentClasses = relationships
      .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
      .map((rel) => classMap.get(rel.to)?.name || "")

    // Find associations
    const associations = relationships
      .filter(
        (rel) =>
          (rel.type === "association" || rel.type === "aggregation" || rel.type === "composition") &&
          (rel.from === cls.id || rel.to === cls.id),
      )
      .map((rel) => {
        const isSource = rel.from === cls.id
        const targetClass = classMap.get(isSource ? rel.to : rel.from)?.name || ""
        return {
          targetClass,
          type: rel.type,
          isSource,
        }
      })

    switch (lang) {
      case "java":
        return generateJavaCode(className, attributes, methods, parentClasses, associations)
      case "python":
        return generatePythonCode(className, attributes, methods, parentClasses, associations)
      case "csharp":
        return generateCSharpCode(className, attributes, methods, parentClasses, associations)
      case "typescript":
        return generateTypeScriptCode(className, attributes, methods, parentClasses, associations)
      case "php":
        return generatePHPCode(className, attributes, methods, parentClasses, associations)
      default:
        return `// Code generation for ${lang} is not implemented yet.`
    }
  }

  // Code generation for different languages
  const generateJavaCode = (
    className: string,
    attributes: string[],
    methods: string[],
    parentClasses: string[],
    associations: { targetClass: string; type: string; isSource: boolean }[],
  ): string => {
    let code = ""

    // Class declaration with inheritance
    if (parentClasses.length > 0) {
      code += `public class ${className} extends ${parentClasses.join(", ")} {\n`
    } else {
      code += `public class ${className} {\n`
    }

    // Add associations as fields
    associations.forEach((assoc) => {
      if (assoc.isSource) {
        if (assoc.type === "composition" || assoc.type === "aggregation") {
          code += `    private ${assoc.targetClass} ${assoc.targetClass.toLowerCase()};\n`
        }
      }
    })

    // Add attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      if (parts.length === 2) {
        const name = parts[0].trim()
        const type = parts[1].trim()
        code += `    private ${type} ${name};\n`
      } else {
        code += `    private String ${attr.trim()};\n`
      }
    })

    code += "\n"

    // Constructor
    code += `    public ${className}() {\n        // Constructor\n    }\n\n`

    // Getters and setters for attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      const type = parts.length === 2 ? parts[1].trim() : "String"

      // Capitalize first letter for method name
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

      // Getter
      code += `    public ${type} get${capitalizedName}() {\n        return ${name};\n    }\n\n`

      // Setter
      code += `    public void set${capitalizedName}(${type} ${name}) {\n        this.${name} = ${name};\n    }\n\n`
    })

    // Add methods
    methods.forEach((method) => {
      const methodSignature = method.trim()
      if (methodSignature.includes("(") && methodSignature.includes(")")) {
        // Method has parameters and return type
        const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
        const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

        code += `    public ${returnType} ${methodSignature} {\n        // TODO: Implement method\n        return ${returnType === "void" ? "" : returnType === "boolean" ? "false" : returnType === "String" ? '""' : "null"};\n    }\n\n`
      } else {
        // Simple method without parameters
        code += `    public void ${methodSignature}() {\n        // TODO: Implement method\n    }\n\n`
      }
    })

    code += "}"
    return code
  }

  const generatePythonCode = (
    className: string,
    attributes: string[],
    methods: string[],
    parentClasses: string[],
    associations: { targetClass: string; type: string; isSource: boolean }[],
  ): string => {
    let code = ""

    // Class declaration with inheritance
    if (parentClasses.length > 0) {
      code += `class ${className}(${parentClasses.join(", ")}):\n`
    } else {
      code += `class ${className}:\n`
    }

    // Constructor with attributes
    code += "    def __init__(self):\n"

    // Add associations as fields
    associations.forEach((assoc) => {
      if (assoc.isSource) {
        if (assoc.type === "composition" || assoc.type === "aggregation") {
          code += `        self.${assoc.targetClass.toLowerCase()} = None\n`
        }
      }
    })

    // Initialize attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      code += `        self.${name} = None\n`
    })

    if (attributes.length === 0 && associations.length === 0) {
      code += "        pass\n"
    }

    code += "\n"

    // Add methods
    methods.forEach((method) => {
      const methodName = method.trim().split("(")[0]

      if (method.includes("(") && method.includes(")")) {
        // Method has parameters
        const paramsMatch = method.match(/$$(.*?)$$/)
        const params = paramsMatch ? paramsMatch[1] : ""

        code += `    def ${methodName}(self${params ? ", " + params : ""}):\n        # TODO: Implement method\n        pass\n\n`
      } else {
        // Simple method without parameters
        code += `    def ${methodName}(self):\n        # TODO: Implement method\n        pass\n\n`
      }
    })

    return code
  }

  const generateCSharpCode = (
    className: string,
    attributes: string[],
    methods: string[],
    parentClasses: string[],
    associations: { targetClass: string; type: string; isSource: boolean }[],
  ): string => {
    let code = ""

    // Class declaration with inheritance
    if (parentClasses.length > 0) {
      code += `public class ${className} : ${parentClasses.join(", ")}\n{\n`
    } else {
      code += `public class ${className}\n{\n`
    }

    // Add associations as fields
    associations.forEach((assoc) => {
      if (assoc.isSource) {
        if (assoc.type === "composition" || assoc.type === "aggregation") {
          code += `    private ${assoc.targetClass} ${assoc.targetClass.toLowerCase()};\n`
        }
      }
    })

    // Add attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      if (parts.length === 2) {
        const name = parts[0].trim()
        const type = parts[1].trim()
        code += `    private ${type} ${name};\n`
      } else {
        code += `    private string ${attr.trim()};\n`
      }
    })

    code += "\n"

    // Constructor
    code += `    public ${className}()\n    {\n        // Constructor\n    }\n\n`

    // Properties for attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      const type = parts.length === 2 ? parts[1].trim() : "string"

      // Capitalize first letter for property name
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

      // C# Property
      code += `    public ${type} ${capitalizedName}\n    {\n        get { return ${name}; }\n        set { ${name} = value; }\n    }\n\n`
    })

    // Add methods
    methods.forEach((method) => {
      const methodSignature = method.trim()
      if (methodSignature.includes("(") && methodSignature.includes(")")) {
        // Method has parameters and return type
        const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
        const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

        code += `    public ${returnType} ${methodSignature}\n    {\n        // TODO: Implement method\n        return ${returnType === "void" ? "" : returnType === "bool" ? "false" : returnType === "string" ? '""' : "null"};\n    }\n\n`
      } else {
        // Simple method without parameters
        code += `    public void ${methodSignature}()\n    {\n        // TODO: Implement method\n    }\n\n`
      }
    })

    code += "}"
    return code
  }

  const generateTypeScriptCode = (
    className: string,
    attributes: string[],
    methods: string[],
    parentClasses: string[],
    associations: { targetClass: string; type: string; isSource: boolean }[],
  ): string => {
    let code = ""

    // Class declaration with inheritance
    if (parentClasses.length > 0) {
      code += `class ${className} extends ${parentClasses.join(", ")} {\n`
    } else {
      code += `class ${className} {\n`
    }

    // Add associations as fields
    associations.forEach((assoc) => {
      if (assoc.isSource) {
        if (assoc.type === "composition" || assoc.type === "aggregation") {
          code += `  private ${assoc.targetClass.toLowerCase()}: ${assoc.targetClass};\n`
        }
      }
    })

    // Add attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      if (parts.length === 2) {
        const name = parts[0].trim()
        const type = parts[1].trim()
        code += `  private ${name}: ${type};\n`
      } else {
        code += `  private ${attr.trim()}: string;\n`
      }
    })

    code += "\n"

    // Constructor
    code += `  constructor() {\n    // Constructor\n  }\n\n`

    // Getters and setters for attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      const type = parts.length === 2 ? parts[1].trim() : "string"

      // Capitalize first letter for method name
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

      // Getter
      code += `  get${capitalizedName}(): ${type} {\n    return this.${name};\n  }\n\n`

      // Setter
      code += `  set${capitalizedName}(${name}: ${type}): void {\n    this.${name} = ${name};\n  }\n\n`
    })

    // Add methods
    methods.forEach((method) => {
      const methodSignature = method.trim()
      if (methodSignature.includes("(") && methodSignature.includes(")")) {
        // Method has parameters and return type
        const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
        const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

        code += `  ${methodSignature}: ${returnType} {\n    // TODO: Implement method\n    return ${returnType === "void" ? "" : returnType === "boolean" ? "false" : returnType === "string" ? '""' : "null"};\n  }\n\n`
      } else {
        // Simple method without parameters
        code += `  ${methodSignature}(): void {\n    // TODO: Implement method\n  }\n\n`
      }
    })

    code += "}"
    return code
  }

  const generatePHPCode = (
    className: string,
    attributes: string[],
    methods: string[],
    parentClasses: string[],
    associations: { targetClass: string; type: string; isSource: boolean }[],
  ): string => {
    let code = "<?php\n\n"

    // Class declaration with inheritance
    if (parentClasses.length > 0) {
      code += `class ${className} extends ${parentClasses.join(", ")} {\n`
    } else {
      code += `class ${className} {\n`
    }

    // Add associations as fields
    associations.forEach((assoc) => {
      if (assoc.isSource) {
        if (assoc.type === "composition" || assoc.type === "aggregation") {
          code += `    private $${assoc.targetClass.toLowerCase()};\n`
        }
      }
    })

    // Add attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      code += `    private $${name};\n`
    })

    code += "\n"

    // Constructor
    code += `    public function __construct() {\n        // Constructor\n    }\n\n`

    // Getters and setters for attributes
    attributes.forEach((attr) => {
      const parts = attr.split(":")
      const name = parts[0].trim()

      // Capitalize first letter for method name
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

      // Getter
      code += `    public function get${capitalizedName}() {\n        return $this->${name};\n    }\n\n`

      // Setter
      code += `    public function set${capitalizedName}($${name}) {\n        $this->${name} = $${name};\n    }\n\n`
    })

    // Add methods
    methods.forEach((method) => {
      const methodName = method.trim().split("(")[0]

      if (method.includes("(") && method.includes(")")) {
        // Method has parameters
        const paramsMatch = method.match(/$$(.*?)$$/)
        const params = paramsMatch ? paramsMatch[1] : ""

        // Convert params to PHP style
        const phpParams = params
          .split(",")
          .map((param) => {
            const paramParts = param.trim().split(":")
            if (paramParts.length > 1) {
              return `$${paramParts[0].trim()}`
            }
            return param ? `$${param.trim()}` : ""
          })
          .join(", ")

        code += `    public function ${methodName}(${phpParams}) {\n        // TODO: Implement method\n        return null;\n    }\n\n`
      } else {
        // Simple method without parameters
        code += `    public function ${methodName}() {\n        // TODO: Implement method\n    }\n\n`
      }
    })

    code += "}\n"
    return code
  }

  if (!diagramData) {
    return (
      <div className="container mx-auto py-6 animate-fade-in">
        <div className="flex items-center mb-6">
          <div className="flex items-center">
            <Link
              href="/draw-diagram"
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Diagram
            </Link>
            <Link
              href="/xml-to-code"
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
            >
              <FileCode className="h-4 w-4 mr-1" />
              XML to Code
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-center flex-1 gradient-text">Generate Code from Diagram</h1>
          <ThemeToggle />
        </div>

        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Code className="h-5 w-5 mr-2 text-primary" />
              No Diagram Data
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">
              No diagram data was provided. Please go back to the diagram editor and try again.
            </p>
            <Link href="/draw-diagram">
              <Button className="btn-hover-effect">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to Diagram Editor
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <div className="flex items-center">
          <Link
            href="/draw-diagram"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Diagram
          </Link>
          <Link
            href="/xml-to-code"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary mr-4 transition-colors"
          >
            <FileCode className="h-4 w-4 mr-1" />
            XML to Code
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">Generate Code from Diagram</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-primary" />
              Generated Code
            </CardTitle>
            <CardDescription>Code generated from your class diagram</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <Select value={language} onValueChange={handleLanguageChange}>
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
              </div>

              {Object.keys(generatedCode).length > 0 && (
                <div className="flex space-x-2">
                  <Button variant="outline" className="btn-hover-effect" onClick={handleEvaluateCode}>
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Evaluate Code
                  </Button>
                  <Button variant="outline" className="btn-hover-effect" onClick={handleDownloadAll}>
                    <Download className="mr-2 h-4 w-4" />
                    Download All
                  </Button>
                </div>
              )}
            </div>

            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="loading-spinner mb-4"></div>
                <p className="text-muted-foreground">Generating code...</p>
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4 overflow-auto flex w-full">
                  {diagramData.classes.map((cls) => (
                    <TabsTrigger key={cls.id} value={cls.id} className="flex-shrink-0">
                      {cls.name}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {diagramData.classes.map((cls) => (
                  <TabsContent key={cls.id} value={cls.id}>
                    <div className="relative">
                      <Textarea value={generatedCode[cls.id] || ""} readOnly className="min-h-[500px] font-mono" />
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="transition-all"
                          onClick={() => handleCopy(generatedCode[cls.id] || "")}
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
                          onClick={() => handleDownload(cls.name, generatedCode[cls.id] || "")}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
