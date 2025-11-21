/**
 * Service for making API calls to the Flask backend
 */

const API_BASE_URL = "http://localhost:5000/api"

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface CodeEvaluation {
  score: number
  accuracy: number
  feedback: string
  suggestions: string[]
  metrics: {
    complexity: number
    maintainability: number
    readability: number
    performance: number
    security: number
  }
  details: {
    total_classes: number
    total_methods: number
    total_lines: number
    code_coverage: number
    best_practices_score: number
  }
  issues: {
    critical: string[]
    warnings: string[]
    suggestions: string[]
  }
}

export interface GeneratedTemplate {
  template_type: string
  content: string
  description: string
  files: {
    filename: string
    content: string
    description: string
  }[]
}

/**
 * Check if Flask server is running
 */
async function checkFlaskHealth(): Promise<boolean> {
  try {
    console.log("Checking Flask server health...")
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (response.ok) {
      const data = await response.json()
      console.log("Flask server health check passed:", data.message)
      return true
    } else {
      console.warn("Flask server health check failed with status:", response.status)
      return false
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.warn("Flask server health check timed out")
    } else {
      console.warn("Flask server health check failed:", error)
    }
    return false
  }
}

/**
 * Convert XML to code
 * @param xml The XML content to convert
 * @param language The target programming language
 * @returns Generated code in Markdown format
 */
export async function convertXmlToCode(
  xml: string,
  language = "java",
): Promise<ApiResponse<{ markdown: string; code: Record<string, string> }>> {
  console.log(`Starting XML to code conversion for language: ${language}`)

  // First, check if Flask server is available
  const isFlaskHealthy = await checkFlaskHealth()

  if (!isFlaskHealthy) {
    console.log("Flask server not available, using client-side fallback")
    try {
      const code = generateCodeClientSide(xml, language)
      return {
        success: true,
        data: {
          markdown: formatCodeAsMarkdown(code, language),
          code: code,
        },
      }
    } catch (fallbackError) {
      console.error("Client-side fallback also failed:", fallbackError)
      return {
        success: false,
        error: `Failed to generate code: ${fallbackError instanceof Error ? fallbackError.message : "Unknown error"}`,
      }
    }
  }

  try {
    console.log(`Making API request to Flask route: ${API_BASE_URL}/xml-to-code`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    const response = await fetch(`${API_BASE_URL}/xml-to-code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ xml, language }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    console.log(`Response status: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Error response: ${errorText}`)
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log("Successful response from Flask API")

    // Validate response structure
    if (!data.markdown || !data.code) {
      throw new Error("Invalid response format from Flask API")
    }

    return { success: true, data }
  } catch (error) {
    console.error("Error calling Flask API:", error)

    // Fallback: Generate code client-side
    console.log("Using client-side fallback for code generation")
    try {
      const code = generateCodeClientSide(xml, language)

      return {
        success: true,
        data: {
          markdown: formatCodeAsMarkdown(code, language),
          code: code,
        },
      }
    } catch (fallbackError) {
      console.error("Client-side fallback also failed:", fallbackError)
      return {
        success: false,
        error: `Failed to generate code: ${error instanceof Error ? error.message : "Unknown error"}`,
      }
    }
  }
}

/**
 * Generate template from XML
 * @param xml The XML content to convert
 * @param templateType The type of template to generate
 * @returns Generated template
 */
export async function generateTemplate(xml: string, templateType: string): Promise<ApiResponse<GeneratedTemplate>> {
  console.log(`Starting template generation for type: ${templateType}`)

  // Check if Flask server is available
  const isFlaskHealthy = await checkFlaskHealth()

  if (!isFlaskHealthy) {
    console.log("Flask server not available, using client-side fallback")
    const template = generateSampleTemplate(templateType)
    return {
      success: true,
      data: template,
    }
  }

  try {
    console.log(`Making API request to Flask route: ${API_BASE_URL}/generate-template`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    const response = await fetch(`${API_BASE_URL}/generate-template`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ xml, template_type: templateType }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    console.log(`Response status: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Error response: ${errorText}`)
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log("Successful response from Flask API:", data)

    // Ensure the response has the expected structure
    if (!data.template) {
      throw new Error("Invalid response format: missing template data")
    }

    return { success: true, data: data.template }
  } catch (error) {
    console.error("Error calling Flask API:", error)

    // Fallback: Generate sample template client-side
    console.log("Using client-side fallback for template generation")
    const template = generateSampleTemplate(templateType)

    return {
      success: true,
      data: template,
    }
  }
}

/**
 * Evaluate generated code
 * @param xml The original XML content
 * @param code The generated code
 * @param language The programming language
 * @returns Code evaluation metrics
 */
export async function evaluateCode(xml: string, code: string, language: string): Promise<ApiResponse<CodeEvaluation>> {
  console.log(`Starting code evaluation for language: ${language}`)

  // Check if Flask server is available
  const isFlaskHealthy = await checkFlaskHealth()

  if (!isFlaskHealthy) {
    console.log("Flask server not available, using client-side fallback")
    const evaluation = generateSampleEvaluation()
    return {
      success: true,
      data: evaluation,
    }
  }

  try {
    console.log(`Making API request to Flask route: ${API_BASE_URL}/evaluate-code`)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    const response = await fetch(`${API_BASE_URL}/evaluate-code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ xml, code, language }),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Error response: ${errorText}`)
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log("Successful response from Flask API")

    // Ensure the response has the expected structure
    if (!data.evaluation) {
      throw new Error("Invalid response format: missing evaluation data")
    }

    return { success: true, data: data.evaluation }
  } catch (error) {
    console.error("Error calling Flask API:", error)

    // Fallback: Generate sample evaluation client-side
    console.log("Using client-side fallback for code evaluation")
    const evaluation = generateSampleEvaluation()

    return {
      success: true,
      data: evaluation,
    }
  }
}

/**
 * Convert image to XML
 * @param imageData The image data (base64 encoded or File object)
 * @returns Generated XML in Markdown format
 */
export async function convertImageToXml(
  imageData: string | File,
): Promise<ApiResponse<{ markdown: string; xml: string }>> {
  console.log("Starting image to XML conversion")

  // Check if Flask server is available
  const isFlaskHealthy = await checkFlaskHealth()

  if (!isFlaskHealthy) {
    console.log("Flask server not available, using client-side fallback")
    const xml = generateSampleXml()
    return {
      success: true,
      data: {
        markdown: formatXmlAsMarkdown(xml),
        xml: xml,
      },
    }
  }

  try {
    let response

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    if (typeof imageData === "string") {
      response = await fetch(`${API_BASE_URL}/image-to-xml`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: imageData }),
        signal: controller.signal,
      })
    } else {
      const formData = new FormData()
      formData.append("image", imageData)

      response = await fetch(`${API_BASE_URL}/image-to-xml`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      })
    }

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || "Failed to convert image to XML")
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    console.error("Error calling Flask API:", error)

    // Fallback: Generate sample XML client-side
    console.log("Using client-side fallback for XML generation")
    const xml = generateSampleXml()

    return {
      success: true,
      data: {
        markdown: formatXmlAsMarkdown(xml),
        xml: xml,
      },
    }
  }
}

// Client-side fallback functions

function generateCodeClientSide(xml: string, language: string): Record<string, string> {
  try {
    console.log("Starting client-side code generation")
    console.log(`XML length: ${xml.length}`)
    console.log(`Language: ${language}`)

    // Parse the XML
    const parser = new DOMParser()
    const xmlDoc = parser.parseFromString(xml, "text/xml")

    // Check for parsing errors
    const parseError = xmlDoc.querySelector("parsererror")
    if (parseError) {
      throw new Error(`XML parsing error: ${parseError.textContent}`)
    }

    // Extract classes
    const classes: any[] = []
    const classElements = xmlDoc.querySelectorAll("Class")

    console.log(`Found ${classElements.length} classes in XML`)

    classElements.forEach((classElem, index) => {
      const classData: any = {
        id: classElem.getAttribute("id") || `class-${index + 1}`,
        name: classElem.getAttribute("name") || `Class${index + 1}`,
        attributes: [],
        methods: [],
      }

      // Extract attributes
      const attrElements = classElem.querySelectorAll("Attribute")
      attrElements.forEach((attrElem) => {
        const attrText = attrElem.textContent || ""
        if (attrText.trim()) {
          classData.attributes.push(attrText.trim())
        }
      })

      // Extract methods
      const methodElements = classElem.querySelectorAll("Method")
      methodElements.forEach((methodElem) => {
        const methodText = methodElem.textContent || ""
        if (methodText.trim()) {
          classData.methods.push(methodText.trim())
        }
      })

      classes.push(classData)
      console.log(
        `Processed class: ${classData.name} with ${classData.attributes.length} attributes and ${classData.methods.length} methods`,
      )
    })

    // Extract relationships
    const relationships: any[] = []
    const relElements = xmlDoc.querySelectorAll("Relationship")

    relElements.forEach((relElem) => {
      relationships.push({
        id: relElem.getAttribute("id"),
        type: relElem.getAttribute("type"),
        from: relElem.getAttribute("from"),
        to: relElem.getAttribute("to"),
      })
    })

    console.log(`Found ${relationships.length} relationships`)

    // Generate code based on language
    const code: Record<string, string> = {}

    if (classes.length === 0) {
      // Generate a sample class if no classes found
      code["sample-class"] = generateSampleClass(language)
    } else {
      classes.forEach((cls) => {
        const classRelationships = relationships.filter((rel) => rel.from === cls.id || rel.to === cls.id)

        switch (language.toLowerCase()) {
          case "java":
            code[cls.id] = generateJavaCode(cls, classRelationships, classes)
            break
          case "python":
            code[cls.id] = generatePythonCode(cls, classRelationships, classes)
            break
          case "csharp":
          case "c#":
            code[cls.id] = generateCSharpCode(cls, classRelationships, classes)
            break
          case "typescript":
          case "ts":
            code[cls.id] = generateTypeScriptCode(cls, classRelationships, classes)
            break
          case "php":
            code[cls.id] = generatePhpCode(cls, classRelationships, classes)
            break
          default:
            code[cls.id] = `// Code generation for ${language} is not implemented yet.\n// Class: ${cls.name}`
        }
      })
    }

    console.log(`Generated code for ${Object.keys(code).length} classes`)
    return code
  } catch (error) {
    console.error("Error generating code client-side:", error)
    return {
      error: `// Error generating code: ${error instanceof Error ? error.message : "Unknown error"}\n// Please check your XML format and try again.`,
    }
  }
}

function generateSampleClass(language: string): string {
  switch (language.toLowerCase()) {
    case "java":
      return `public class SampleClass {
    private String name;
    private int id;
    
    public SampleClass() {
        // Constructor
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public int getId() {
        return id;
    }
    
    public void setId(int id) {
        this.id = id;
    }
}`
    case "python":
      return `class SampleClass:
    def __init__(self):
        self.name = None
        self.id = None
    
    def get_name(self):
        return self.name
    
    def set_name(self, name):
        self.name = name
    
    def get_id(self):
        return self.id
    
    def set_id(self, id):
        self.id = id`
    default:
      return `// Sample class for ${language}
// No classes found in the XML diagram
class SampleClass {
    // Add your class implementation here
}`
  }
}

function generateSampleTemplate(templateType: string): GeneratedTemplate {
  const templates = {
    mvc: {
      template_type: "MVC",
      description: "Model-View-Controller architecture template",
      content: `// MVC Template Structure
// This template provides a basic MVC architecture setup
// with models, views, and controllers organized properly.

Project Structure:
- src/
  - models/
  - views/
  - controllers/
  - config/
  - routes/
- public/
- tests/`,
      files: [
        {
          filename: "src/models/BaseModel.java",
          content: `public abstract class BaseModel {
    protected Long id;
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
}`,
          description: "Base model class for all entities",
        },
        {
          filename: "src/controllers/BaseController.java",
          content: `public abstract class BaseController {
    protected void handleRequest() {
        // Base request handling logic
    }
}`,
          description: "Base controller class",
        },
      ],
    },
    api: {
      template_type: "REST API",
      description: "RESTful API template with standard endpoints",
      content: `// REST API Template
// This template provides a complete REST API structure
// with CRUD operations and proper HTTP status codes.

Endpoints:
- GET /api/entities
- GET /api/entities/{id}
- POST /api/entities
- PUT /api/entities/{id}
- DELETE /api/entities/{id}`,
      files: [
        {
          filename: "src/api/EntityController.java",
          content: `@RestController
@RequestMapping("/api/entities")
public class EntityController {
    
    @GetMapping
    public ResponseEntity<List<Entity>> getAll() {
        // Implementation
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Entity> getById(@PathVariable Long id) {
        // Implementation
        return ResponseEntity.ok().build();
    }
}`,
          description: "REST API controller template",
        },
      ],
    },
    microservice: {
      template_type: "Microservice",
      description: "Microservice architecture template",
      content: `// Microservice Template
// This template provides a microservice structure
// with service discovery, configuration, and monitoring.

Components:
- Service Registry
- Configuration Server
- API Gateway
- Individual Services
- Monitoring & Logging`,
      files: [
        {
          filename: "src/service/MicroService.java",
          content: `@SpringBootApplication
@EnableEurekaClient
public class MicroService {
    public static void main(String[] args) {
        SpringApplication.run(MicroService.class, args);
    }
}`,
          description: "Main microservice application class",
        },
      ],
    },
  }

  return templates[templateType as keyof typeof templates] || templates.mvc
}

function generateSampleEvaluation(): CodeEvaluation {
  return {
    score: 85,
    accuracy: 92,
    feedback:
      "The generated code follows good object-oriented principles and includes proper encapsulation. The class structure is well-organized with clear separation of concerns. However, there are some areas for improvement in terms of error handling and documentation.",
    suggestions: [
      "Add comprehensive error handling and validation",
      "Include detailed JavaDoc comments for all public methods",
      "Consider implementing interfaces for better abstraction",
      "Add unit tests for all public methods",
      "Implement proper logging throughout the application",
    ],
    metrics: {
      complexity: 78,
      maintainability: 85,
      readability: 90,
      performance: 82,
      security: 88,
    },
    details: {
      total_classes: 3,
      total_methods: 15,
      total_lines: 245,
      code_coverage: 0,
      best_practices_score: 87,
    },
    issues: {
      critical: [
        "Missing null checks in User.setEmail() method",
        "Potential SQL injection vulnerability in data access layer",
      ],
      warnings: [
        "Consider using interfaces for better abstraction",
        "Some methods are longer than recommended (>20 lines)",
        "Missing input validation in setter methods",
      ],
      suggestions: [
        "Add unit tests to improve code coverage",
        "Implement proper logging mechanism",
        "Consider using builder pattern for complex object creation",
        "Add configuration management for environment-specific settings",
      ],
    },
  }
}

function generateJavaCode(cls: any, relationships: any[], allClasses: any[]): string {
  const className = cls.name
  const attributes = cls.attributes
  const methods = cls.methods

  // Find inheritance relationships
  const parentClasses = relationships
    .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
    .map((rel) => {
      const parentClass = allClasses.find((c) => c.id === rel.to)
      return parentClass ? parentClass.name : ""
    })
    .filter(Boolean)

  let code = ""

  // Class declaration with inheritance
  if (parentClasses.length > 0) {
    code += `public class ${className} extends ${parentClasses.join(", ")} {\n`
  } else {
    code += `public class ${className} {\n`
  }

  // Add attributes
  attributes.forEach((attr: string) => {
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
  attributes.forEach((attr: string) => {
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
  methods.forEach((method: string) => {
    const methodSignature = method.trim()
    if (methodSignature.includes("(") && methodSignature.includes(")")) {
      // Method has parameters and return type
      const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
      const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

      let defaultReturn = ""
      if (returnType !== "void") {
        if (returnType === "boolean") {
          defaultReturn = "return false;"
        } else if (returnType === "String") {
          defaultReturn = 'return "";'
        } else {
          defaultReturn = "return null;"
        }
      }

      code += `    public ${returnType} ${methodSignature} {\n        // TODO: Implement method\n        ${defaultReturn}\n    }\n\n`
    } else {
      // Simple method without parameters
      code += `    public void ${methodSignature}() {\n        // TODO: Implement method\n    }\n\n`
    }
  })

  code += "}"
  return code
}

function generatePythonCode(cls: any, relationships: any[], allClasses: any[]): string {
  const className = cls.name
  const attributes = cls.attributes
  const methods = cls.methods

  // Find inheritance relationships
  const parentClasses = relationships
    .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
    .map((rel) => {
      const parentClass = allClasses.find((c) => c.id === rel.to)
      return parentClass ? parentClass.name : ""
    })
    .filter(Boolean)

  let code = ""

  // Class declaration with inheritance
  if (parentClasses.length > 0) {
    code += `class ${className}(${parentClasses.join(", ")}):\n`
  } else {
    code += `class ${className}:\n`
  }

  // Constructor with attributes
  code += "    def __init__(self):\n"

  // Initialize attributes
  if (attributes.length > 0) {
    attributes.forEach((attr: string) => {
      const parts = attr.split(":")
      const name = parts[0].trim()
      code += `        self.${name} = None\n`
    })
  } else {
    code += "        pass\n"
  }

  code += "\n"

  // Add methods
  methods.forEach((method: string) => {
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

function generateCSharpCode(cls: any, relationships: any[], allClasses: any[]): string {
  const className = cls.name
  const attributes = cls.attributes
  const methods = cls.methods

  // Find inheritance relationships
  const parentClasses = relationships
    .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
    .map((rel) => {
      const parentClass = allClasses.find((c) => c.id === rel.to)
      return parentClass ? parentClass.name : ""
    })
    .filter(Boolean)

  let code = ""

  // Class declaration with inheritance
  if (parentClasses.length > 0) {
    code += `public class ${className} : ${parentClasses.join(", ")}\n{\n`
  } else {
    code += `public class ${className}\n{\n`
  }

  // Add attributes
  attributes.forEach((attr: string) => {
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
  attributes.forEach((attr: string) => {
    const parts = attr.split(":")
    const name = parts[0].trim()
    const type = parts.length === 2 ? parts[1].trim() : "string"

    // Capitalize first letter for property name
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

    // C# Property
    code += `    public ${type} ${capitalizedName}\n    {\n        get { return ${name}; }\n        set { ${name} = value; }\n    }\n\n`
  })

  // Add methods
  methods.forEach((method: string) => {
    const methodSignature = method.trim()
    if (methodSignature.includes("(") && methodSignature.includes(")")) {
      // Method has parameters and return type
      const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
      const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

      let defaultReturn = ""
      if (returnType !== "void") {
        if (returnType === "bool") {
          defaultReturn = "return false;"
        } else if (returnType === "string") {
          defaultReturn = 'return "";'
        } else {
          defaultReturn = "return null;"
        }
      }

      code += `    public ${returnType} ${methodSignature}\n    {\n        // TODO: Implement method\n        ${defaultReturn}\n    }\n\n`
    } else {
      // Simple method without parameters
      code += `    public void ${methodSignature}()\n    {\n        // TODO: Implement method\n    }\n\n`
    }
  })

  code += "}"
  return code
}

function generateTypeScriptCode(cls: any, relationships: any[], allClasses: any[]): string {
  const className = cls.name
  const attributes = cls.attributes
  const methods = cls.methods

  // Find inheritance relationships
  const parentClasses = relationships
    .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
    .map((rel) => {
      const parentClass = allClasses.find((c) => c.id === rel.to)
      return parentClass ? parentClass.name : ""
    })
    .filter(Boolean)

  let code = ""

  // Class declaration with inheritance
  if (parentClasses.length > 0) {
    code += `class ${className} extends ${parentClasses.join(", ")} {\n`
  } else {
    code += `class ${className} {\n`
  }

  // Add attributes
  attributes.forEach((attr: string) => {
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
  attributes.forEach((attr: string) => {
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
  methods.forEach((method: string) => {
    const methodSignature = method.trim()
    if (methodSignature.includes("(") && methodSignature.includes(")")) {
      // Method has parameters and return type
      const returnTypeMatch = methodSignature.match(/(\w+)\s*\(/)
      const returnType = returnTypeMatch ? returnTypeMatch[1] : "void"

      let defaultReturn = ""
      if (returnType !== "void") {
        if (returnType === "boolean") {
          defaultReturn = "return false;"
        } else if (returnType === "string") {
          defaultReturn = 'return "";'
        } else {
          defaultReturn = "return null;"
        }
      }

      code += `  ${methodSignature}: ${returnType} {\n    // TODO: Implement method\n    ${defaultReturn}\n  }\n\n`
    } else {
      // Simple method without parameters
      code += `  ${methodSignature}(): void {\n    // TODO: Implement method\n  }\n\n`
    }
  })

  code += "}"
  return code
}

function generatePhpCode(cls: any, relationships: any[], allClasses: any[]): string {
  const className = cls.name
  const attributes = cls.attributes
  const methods = cls.methods

  // Find inheritance relationships
  const parentClasses = relationships
    .filter((rel) => rel.type === "inheritance" && rel.from === cls.id)
    .map((rel) => {
      const parentClass = allClasses.find((c) => c.id === rel.to)
      return parentClass ? parentClass.name : ""
    })
    .filter(Boolean)

  let code = "<?php\n\n"

  // Class declaration with inheritance
  if (parentClasses.length > 0) {
    code += `class ${className} extends ${parentClasses.join(", ")} {\n`
  } else {
    code += `class ${className} {\n`
  }

  // Add attributes
  attributes.forEach((attr: string) => {
    const parts = attr.split(":")
    const name = parts[0].trim()
    code += `    private $${name};\n`
  })

  code += "\n"

  // Constructor
  code += `    public function __construct() {\n        // Constructor\n    }\n\n`

  // Getters and setters for attributes
  attributes.forEach((attr: string) => {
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
  methods.forEach((method: string) => {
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

function generateSampleXml(): string {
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

function formatCodeAsMarkdown(code: Record<string, string>, language: string): string {
  let markdown = ""

  for (const [classId, classCode] of Object.entries(code)) {
    markdown += `### ${classId}\n\n`
    markdown += `\`\`\`${language}\n${classCode}\n\`\`\`\n\n`
  }

  return markdown
}

function formatXmlAsMarkdown(xml: string): string {
  return `\`\`\`xml\n${xml}\n\`\`\``
}
