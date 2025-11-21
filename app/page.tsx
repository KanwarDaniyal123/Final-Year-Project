import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { FileCode, PenTool, Code, Upload, ArrowRight } from "lucide-react"

export default function Page() {
  return (
    <div className="container mx-auto py-8 animate-fade-in">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold gradient-text">WebCodeGen</h1>
        <ThemeToggle />
      </header>

      <div className="max-w-4xl mx-auto">
        <section className="mb-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Generate Code from Class Diagrams</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Draw class diagrams, convert UML to XML, or directly transform XML into code in multiple programming
            languages
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/draw-diagram" className="block">
              <Button variant="outline" className="w-full h-16 card-hover-effect">
                <PenTool className="mr-2 h-5 w-5 text-primary" />
                Draw Diagram
              </Button>
            </Link>
            <Link href="/xml-to-code" className="block">
              <Button variant="outline" className="w-full h-16 card-hover-effect">
                <FileCode className="mr-2 h-5 w-5 text-secondary" />
                XML to Code
              </Button>
            </Link>
            <Link href="/xml-to-template" className="block">
              <Button variant="outline" className="w-full h-16 card-hover-effect">
                <Code className="mr-2 h-5 w-5 text-accent" />
                XML to Template
              </Button>
            </Link>
            <Link href="/convert-uml" className="block">
              <Button variant="outline" className="w-full h-16 card-hover-effect">
                <Upload className="mr-2 h-5 w-5 text-primary" />
                UML to XML
              </Button>
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card className="animate-slide-up stagger-1">
            <CardHeader>
              <CardTitle className="flex items-center">
                <PenTool className="h-5 w-5 mr-2 text-primary" />
                Draw Class Diagrams
              </CardTitle>
              <CardDescription>Create UML class diagrams with our interactive tool</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Use our intuitive diagram editor to create class diagrams with attributes, methods, and relationships.
                Customize colors, fonts, and styles to make your diagrams visually appealing.
              </p>
              <Link href="/draw-diagram">
                <Button className="w-full btn-hover-effect">
                  Start Drawing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="animate-slide-up stagger-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileCode className="h-5 w-5 mr-2 text-secondary" />
                XML to Code Conversion
              </CardTitle>
              <CardDescription>Transform XML class diagrams into code</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Convert XML representations of class diagrams into code in multiple programming languages including
                Java, Python, C#, TypeScript, and PHP.
              </p>
              <Link href="/xml-to-code">
                <Button className="w-full btn-hover-effect">
                  Convert XML
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="animate-slide-up stagger-3">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="h-5 w-5 mr-2 text-accent" />
                UML to XML Conversion
              </CardTitle>
              <CardDescription>Convert UML diagrams to XML format</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Upload images of UML class diagrams and convert them to XML format. Our tool analyzes the diagram and
                extracts classes, attributes, methods, and relationships.
              </p>
              <Link href="/convert-uml">
                <Button className="w-full btn-hover-effect">
                  Convert UML
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="animate-slide-up stagger-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Code className="h-5 w-5 mr-2 text-primary" />
                Template Generation
              </CardTitle>
              <CardDescription>Generate project templates from XML</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Transform XML class diagrams into complete project templates including MVC architecture, REST APIs,
                microservices, and design patterns.
              </p>
              <Link href="/xml-to-template">
                <Button className="w-full btn-hover-effect">
                  Generate Template
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="animate-slide-up stagger-5">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Code className="h-5 w-5 mr-2 text-primary" />
                Code Generation
              </CardTitle>
              <CardDescription>Generate code from descriptions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Describe the code you need, and our tool will generate it for you. Supports multiple programming
                languages and can generate classes, interfaces, and more.
              </p>
              <Link href="/generate-code">
                <Button className="w-full btn-hover-effect">
                  Generate Code
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
