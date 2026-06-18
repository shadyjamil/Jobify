import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Sparkles, Download, Plus, Trash2, Linkedin, Github, Globe, Award, ArrowLeft } from "lucide-react";
import { AuthDialog } from "./AuthDialog";
import axios from "axios";
import { generateCV } from "../services/api";

interface CVGeneratorProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

export function CVGenerator({ isAuthenticated, onNavigate }: CVGeneratorProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    summary: "",
    linkedin: "",
    github: "",
    website: "",
  });
  const [experiences, setExperiences] = useState<any[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [certificates, setCertificates] = useState<{ name: string; link: string }[]>([]);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };
  const handleInputChange = (e: any) => {
  if (!checkAuth()) return;
  const { id, value } = e.target;
  setFormData({ ...formData, [id]: value });
};

const handleDownload = async () => {
  try {
    // أولاً: توليد الـ CV
    const response = await generateCV({
      name: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      skills: skills.join(", "),
      experience: experiences.map(e => e.content).join("\n"),
      education: "",
      projects: "",
      job_title: formData.title,
    });
    const cvText = response.data.cv;

    // تانياً: تحويله لـ PDF عن طريق الـ Flask
    const pdfResponse = await axios.post(
      "/ai/generator/export-pdf",
      { cv: cvText },
      { responseType: "blob" }
    );

    // تنزيل الـ PDF
    const blob = new Blob([pdfResponse.data], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my_cv.pdf";
    a.click();
    URL.revokeObjectURL(url);

  } catch (err) {
    alert("حصل خطأ في توليد الـ CV!");
  }
};
  const addExperience = () => {
    if (!checkAuth()) return;
    setExperiences([
      ...experiences,
      {
        content: "",
      },
    ]);
  };

  const updateExperience = (index: number, value: string) => {
    if (!checkAuth()) return;
    const updated = [...experiences];
    updated[index].content = value;
    setExperiences(updated);
  };

  const removeExperience = (index: number) => {
    if (!checkAuth()) return;
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const addSkill = (skill: string) => {
    if (!checkAuth()) return;
    if (skill && !skills.includes(skill)) {
      setSkills([...skills, skill]);
    }
  };

  const removeSkill = (skill: string) => {
    if (!checkAuth()) return;
    setSkills(skills.filter((s) => s !== skill));
  };

  const addCertificate = () => {
    if (!checkAuth()) return;
    setCertificates([...certificates, { name: "", link: "" }]);
  };

  const updateCertificate = (index: number, field: "name" | "link", value: string) => {
    if (!checkAuth()) return;
    const updated = [...certificates];
    updated[index][field] = value;
    setCertificates(updated);
  };

  const removeCertificate = (index: number) => {
    if (!checkAuth()) return;
    setCertificates(certificates.filter((_, i) => i !== index));
  };

  const generateWithAI = () => {
    if (!checkAuth()) return;
    // Mock AI generation
    setFormData({
      ...formData,
      summary:
        "Results-driven professional with 5+ years of experience in software development. Proven track record of delivering high-quality solutions and leading cross-functional teams. Passionate about leveraging technology to solve complex business challenges.",
    });
  };


  return (
    <div className="min-h-screen bg-gray-50 py-12 w-full">
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onLogin={() => {
          setShowAuthDialog(false);
          onNavigate("login");
        }}
        onSignup={() => {
          setShowAuthDialog(false);
          onNavigate("signup");
        }}
      />
      <div className="container mx-auto px-4 max-w-6xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("home")}
          className="mb-4 hover:text-green-600"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
        
        <div className="mb-8">
          <h1 className="text-4xl mb-4">CV Generator</h1>
          <p className="text-xl text-gray-600">
            Create a professional CV with AI assistance and customizable templates
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    1
                  </div>
                  Personal Information
                </CardTitle>
                <CardDescription>Enter your basic contact details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      onFocus={() => checkAuth()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      onFocus={() => checkAuth()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      placeholder="+1 234 567 8900"
                      value={formData.phone}
                      onChange={handleInputChange}
                      onFocus={() => checkAuth()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      placeholder="San Francisco, CA"
                      value={formData.location}
                      onChange={handleInputChange}
                      onFocus={() => checkAuth()}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Professional Title</Label>
                  <Input
                    id="title"
                    placeholder="Senior Software Engineer"
                    value={formData.title}
                    onChange={handleInputChange}
                    onFocus={() => checkAuth()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn Profile</Label>
                  <Input
                    id="linkedin"
                    placeholder="https://www.linkedin.com/in/johndoe"
                    value={formData.linkedin}
                    onChange={handleInputChange}
                    onFocus={() => checkAuth()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="github">GitHub Profile</Label>
                  <Input
                    id="github"
                    placeholder="https://github.com/johndoe"
                    value={formData.github}
                    onChange={handleInputChange}
                    onFocus={() => checkAuth()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    placeholder="https://www.johndoe.com"
                    value={formData.website}
                    onChange={handleInputChange}
                    onFocus={() => checkAuth()}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Professional Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    2
                  </div>
                  Professional Summary
                </CardTitle>
                <CardDescription>
                  Write a compelling summary or let AI generate one for you
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Write a brief summary of your professional background..."
                  value={formData.summary}
                  onChange={(e) => {
                    if (checkAuth()) {
                      setFormData({ ...formData, summary: e.target.value });
                    }
                  }}
                  onFocus={() => checkAuth()}
                  className="min-h-[120px]"
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={generateWithAI}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate with AI
                </Button>
              </CardContent>
            </Card>

            {/* Step 3: Work Experience */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    3
                  </div>
                  Work Experience
                </CardTitle>
                <CardDescription>Add your professional experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {experiences.map((exp, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Experience {index + 1}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExperience(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Textarea
                      placeholder="Job description and achievements..."
                      value={exp.content}
                      onChange={(e) => updateExperience(index, e.target.value)}
                      onFocus={() => checkAuth()}
                    />
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={addExperience}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Experience
                </Button>
              </CardContent>
            </Card>

            {/* Step 4: Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    4
                  </div>
                  Skills
                </CardTitle>
                <CardDescription>Add your key skills and competencies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a skill and press Enter"
                    onFocus={() => checkAuth()}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        addSkill((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      const input = document.querySelector(
                        'input[placeholder="Type a skill and press Enter"]'
                      ) as HTMLInputElement;
                      if (input) {
                        addSkill(input.value);
                        input.value = "";
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer hover:bg-red-100"
                      onClick={() => removeSkill(skill)}
                    >
                      {skill}
                      <Trash2 className="h-3 w-3 ml-2" />
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Step 5: Certificates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    5
                  </div>
                  Certificates
                </CardTitle>
                <CardDescription>Add your professional certificates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {certificates.map((cert, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Certificate {index + 1}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCertificate(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        placeholder="Certificate Name"
                        value={cert.name}
                        onChange={(e) => updateCertificate(index, "name", e.target.value)}
                        onFocus={() => checkAuth()}
                      />
                      <Input
                        placeholder="Certificate Link"
                        value={cert.link}
                        onChange={(e) => updateCertificate(index, "link", e.target.value)}
                        onFocus={() => checkAuth()}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={addCertificate}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Certificate
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Download Section */}
          <div className="space-y-6">
            <Card className="lg:sticky lg:top-24">
              <CardHeader>
                <CardTitle>Download CV</CardTitle>
                <CardDescription>Generate your professional CV</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
  className="w-full bg-green-600 hover:bg-green-700"
  onClick={() => handleDownload()}
  type="button"
>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>

                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800">
                    <Sparkles className="h-4 w-4 inline mr-1" />
                    Pro tip: Use AI suggestions to enhance your CV content
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}