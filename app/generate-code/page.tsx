"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, Play, Copy, Check, Download, Code, Sparkles, FileCode } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { ThemeToggle } from "@/components/theme-toggle"

const programmingLanguages = [
  { value: "java", label: "Java" },
  { value: "python", label: "Python" },
  { value: "csharp", label: "C#" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "cpp", label: "C++" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
]

export default function GenerateCodePage() {
  const [inputText, setInputText] = useState("")
  const [outputCode, setOutputCode] = useState("")
  const [language, setLanguage] = useState("java")
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [copied])

  const handleGenerate = () => {
    if (!inputText.trim()) return

    setIsGenerating(true)

    // Simulate code generation with a timeout
    setTimeout(() => {
      // This is a placeholder. In a real application, you would call an API
      // to generate the code based on the input text and selected language
      const generatedCode = generateSampleCode(inputText, language)
      setOutputCode(generatedCode)
      setIsGenerating(false)

      toast({
        title: "Code Generated",
        description: `Generated ${programmingLanguages.find((l) => l.value === language)?.label} code successfully`,
      })
    }, 1500)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(outputCode)
    setCopied(true)
    toast({
      title: "Copied to clipboard",
      description: "Code has been copied to your clipboard",
    })
  }

  // This is a simple placeholder function to generate sample code
  // In a real application, this would be replaced with an actual code generation service
  const generateSampleCode = (input: string, lang: string) => {
    const className = input.includes("class") ? input.split("class")[1]?.trim().split(/\s+/)[0] || "MyClass" : "MyClass"

    switch (lang) {
      case "java":
        return `public class ${className} {\n    // Generated from your input\n    private String name;\n    \n    public ${className}() {\n        // Constructor\n    }\n    \n    public String getName() {\n        return name;\n    }\n    \n    public void setName(String name) {\n        this.name = name;\n    }\n}`
      case "python":
        return `class ${className}:\n    # Generated from your input\n    def __init__(self):\n        self.name = None\n        \n    def get_name(self):\n        return self.name\n        \n    def set_name(self, name):\n        self.name = name`
      case "csharp":
        return `public class ${className}\n{\n    // Generated from your input\n    private string name;\n    \n    public ${className}()\n    {\n        // Constructor\n    }\n    \n    public string Name\n    {\n        get { return name; }\n        set { name = value; }\n    }\n}`
      case "javascript":
        return `class ${className} {\n  // Generated from your input\n  constructor() {\n    this.name = null;\n  }\n  \n  getName() {\n    return this.name;\n  }\n  \n  setName(name) {\n    this.name = name;\n  }\n}`
      case "typescript":
        return `class ${className} {\n  // Generated from your input\n  private name: string;\n  \n  constructor() {\n    // Constructor\n  }\n  \n  getName(): string {\n    return this.name;\n  }\n  \n  setName(name: string): void {\n    this.name = name;\n  }\n}`
      case "cpp":
        return `class ${className} {\nprivate:\n    // Generated from your input\n    std::string name;\n    \npublic:\n    ${className}() {\n        // Constructor\n    }\n    \n    std::string getName() {\n        return name;\n    }\n    \n    void setName(std::string newName) {\n        name = newName;\n    }\n};`
      case "php":
        return `<?php\n\nclass ${className} {\n    // Generated from your input\n    private $name;\n    \n    public function __construct() {\n        // Constructor\n    }\n    \n    public function getName() {\n        return $this->name;\n    }\n    \n    public function setName($name) {\n        $this->name = $name;\n    }\n}`
      case "ruby":
        return `class ${className}\n  # Generated from your input\n  attr_accessor :name\n  \n  def initialize\n    # Constructor\n  end\nend`
      case "swift":
        return `class ${className} {\n    // Generated from your input\n    private var name: String?\n    \n    init() {\n        // Constructor\n    }\n    \n    func getName() -> String? {\n        return name\n    }\n    \n    func setName(name: String) {\n        self.name = name\n    }\n}`
      case "kotlin":
        return `class ${className} {\n    // Generated from your input\n    private var name: String? = null\n    \n    fun getName(): String? {\n        return name\n    }\n    \n    fun setName(name: String) {\n        this.name = name\n    }\n}`
      default:
        return `// Code generation for ${lang} is not implemented yet.`
    }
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
        <h1 className="text-3xl font-bold text-center flex-1 gradient-text">Code Generation</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="h-full animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Code className="h-5 w-5 mr-2 text-primary" />
              Input
            </CardTitle>
            <CardDescription>
              Enter your specifications or description for the code you want to generate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Enter your code specifications here..."
              className="min-h-[400px] transition-all focus:border-primary"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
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
                disabled={!inputText.trim() || isGenerating}
                className="flex-1 btn-hover-effect gradient-bg text-white border-0"
              >
                {isGenerating ? (
                  <>
                    <div className="loading-spinner mr-2"></div>
                    Generating...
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
            <CardTitle className="flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-primary" />
              Generated Code
            </CardTitle>
            <CardDescription>The generated code will appear here</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Textarea
                value={outputCode}
                readOnly
                className="min-h-[400px] font-mono"
                placeholder="Generated code will appear here..."
              />
              {outputCode && (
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
            {outputCode && (
              <Button
                className="w-full mt-4 btn-hover-effect gradient-bg text-white border-0"
                onClick={() => {
                  const blob = new Blob([outputCode], { type: "text/plain" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  const extension =
                    language === "python"
                      ? "py"
                      : language === "javascript"
                        ? "js"
                        : language === "typescript"
                          ? "ts"
                          : language === "csharp"
                            ? "cs"
                            : language === "cpp"
                              ? "cpp"
                              : language === "php"
                                ? "php"
                                : language === "ruby"
                                  ? "rb"
                                  : language === "swift"
                                    ? "swift"
                                    : language === "kotlin"
                                      ? "kt"
                                      : "java"
                  a.href = url
                  a.download = `${inputText.includes("class") ? inputText.split("class")[1]?.trim().split(/\s+/)[0] || "MyClass" : "MyClass"}.${extension}`
                  document.body.appendChild(a)
                  a.click()
                  document.body.removeChild(a)
                  URL.revokeObjectURL(url)

                  toast({
                    title: "Code Downloaded",
                    description: "Your code file has been downloaded",
                  })
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                Download Code
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
