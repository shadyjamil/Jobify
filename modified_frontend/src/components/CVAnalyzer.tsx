import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  TrendingUp,
  Award,
  Target,
  Lightbulb,
  ArrowLeft,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";
import { analyzeCVFile } from "../services/api";

interface CVAnalyzerProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

interface AnalysisResult {
  overallScore: number;
  scores: {
    formatting: number;
    content: number;
    keywords: number;
    experience: number;
    skills: number;
  };
  strengths: string[];
  improvements: string[];
  suggestions: string[];
}

export function CVAnalyzer({ isAuthenticated, onNavigate }: CVAnalyzerProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!checkAuth()) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setAnalyzing(true);
    setError("");
    setAnalysisComplete(false);

    try {
      const response = await analyzeCVFile(file);
const data = response.data;
setResult({
  overallScore: data.score,
  scores: {
    formatting: data.score,
    content: data.score,
    keywords: data.score,
    experience: data.has_experience ? 90 : 40,
    skills: Math.min(data.detected_skills?.length * 10, 100),
  },
  strengths: data.detected_skills?.map((s: string) => `✅ ${s}`) ?? [],
  improvements: data.suggestions ?? [],
  suggestions: data.suggestions ?? [],
});
      setAnalysisComplete(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || "حصل خطأ في تحليل الـ CV، حاول تاني!");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeClick = () => {
    if (!checkAuth()) return;
    document.getElementById("fileInput")?.click();
  };

  // Fallback mock data if backend doesn't return expected shape
  const scores = result?.scores ?? { formatting: 85, content: 75, keywords: 70, experience: 80, skills: 82 };
  const overallScore = result?.overallScore ?? 78;
  const strengths = result?.strengths ?? [
    "Clear professional summary that highlights key achievements",
    "Well-structured work experience with quantifiable results",
    "Relevant technical skills aligned with industry standards",
    "Strong educational background with certifications",
  ];
  const improvements = result?.improvements ?? [
    "Add more specific metrics and numbers to quantify achievements",
    "Include industry-specific keywords for ATS optimization",
    "Expand on leadership and soft skills examples",
    "Consider adding a portfolio or projects section",
  ];
  const suggestions = result?.suggestions ?? [
    "Use action verbs like 'Led', 'Implemented', 'Increased' to start bullet points",
    "Tailor your CV to specific job descriptions for better ATS performance",
    "Keep CV length to 2 pages maximum for optimal readability",
    "Include links to LinkedIn, GitHub, or professional portfolio",
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 w-full">
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onLogin={() => { setShowAuthDialog(false); onNavigate("login"); }}
        onSignup={() => { setShowAuthDialog(false); onNavigate("signup"); }}
      />
      <div className="container mx-auto px-4 max-w-6xl">
        <Button variant="ghost" size="sm" onClick={() => onNavigate("home")} className="mb-4 hover:text-green-600">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl mb-4">CV Analyzer</h1>
          <p className="text-xl text-gray-600">Get intelligent feedback on your CV with AI-powered analysis</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Upload Your CV
              </CardTitle>
              <CardDescription>Upload your CV file for AI-powered analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer"
                onClick={handleAnalyzeClick}
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">PDF, DOC, DOCX (Max 5MB)</p>
              </div>

              {uploadedFile && (
                <p className="text-sm text-green-600">✓ {uploadedFile.name}</p>
              )}

              {error && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-md">{error}</div>
              )}

              <input
                type="file"
                id="fileInput"
                className="hidden"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
              />

              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={handleAnalyzeClick}
                disabled={analyzing}
              >
                {analyzing ? "جاري التحليل..." : "Analyze CV"}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            {!analysisComplete ? (
              <Card className="lg:sticky lg:top-24">
                <CardHeader>
                  <CardTitle>Analysis Results</CardTitle>
                  <CardDescription>Your CV analysis will appear here</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <Target className="h-12 w-12 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-center">
                    {analyzing ? "جاري تحليل الـ CV..." : "Upload your CV to get started"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Overall Score</span>
                      <Badge className="text-lg px-4 py-1 bg-green-600">{overallScore}/100</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={overallScore} className="h-3" />
                    <p className="text-sm text-gray-600 mt-3">
                      Your CV shows strong potential with room for improvement in key areas
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Detailed Analysis</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(scores).map(([key, value]) => (
                      <div key={key}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="capitalize">{key}</span>
                          <span className="text-sm">{value}/100</span>
                        </div>
                        <Progress value={value} className="h-2" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>

        {analysisComplete && (
          <Card className="mt-6">
            <CardContent className="pt-6">
              <Tabs defaultValue="strengths">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="strengths">Strengths</TabsTrigger>
                  <TabsTrigger value="improvements">Improvements</TabsTrigger>
                  <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                </TabsList>

                <TabsContent value="strengths" className="space-y-4 mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg">What's Working Well</h3>
                  </div>
                  {strengths.map((s, i) => (
                    <div key={i} className="flex gap-3 p-4 bg-green-50 rounded-lg">
                      <Award className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-700">{s}</p>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="improvements" className="space-y-4 mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-orange-600" />
                    <h3 className="text-lg">Areas for Improvement</h3>
                  </div>
                  {improvements.map((s, i) => (
                    <div key={i} className="flex gap-3 p-4 bg-orange-50 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-700">{s}</p>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="suggestions" className="space-y-4 mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg">Expert Suggestions</h3>
                  </div>
                  {suggestions.map((s, i) => (
                    <div key={i} className="flex gap-3 p-4 bg-green-50 rounded-lg">
                      <Lightbulb className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-700">{s}</p>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
