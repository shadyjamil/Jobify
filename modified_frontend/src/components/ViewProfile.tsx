import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  MapPin,
  Briefcase,
  Mail,
  Phone,
  Linkedin,
  Github,
  Globe,
  Calendar,
  Award,
  GraduationCap,
  MessageCircle,
  UserPlus,
  ArrowLeft,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface ViewProfileProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
  userId?: number;
}

export function ViewProfile({ isAuthenticated, onNavigate, userId = 1 }: ViewProfileProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const handleConnect = () => {
    if (!checkAuth()) return;
    setIsConnected(!isConnected);
  };

  const handleMessage = () => {
    if (!checkAuth()) return;
    onNavigate("messages");
  };

  // Mock user data
  const user = {
    name: "Sarah Johnson",
    title: "Senior Software Engineer",
    company: "Tech Corp",
    location: "San Francisco, CA",
    email: "sarah.johnson@example.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/sarahjohnson",
    github: "github.com/sarahjohnson",
    website: "sarahjohnson.dev",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop",
    bio: "Passionate software engineer with 8+ years of experience in building scalable web applications. Specialized in React, Node.js, and cloud technologies. Love mentoring junior developers and contributing to open-source projects.",
    joinDate: "January 2020",
    skills: [
      "React",
      "TypeScript",
      "Node.js",
      "Python",
      "AWS",
      "Docker",
      "GraphQL",
      "MongoDB",
      "PostgreSQL",
      "Git",
    ],
    experience: [
      {
        title: "Senior Software Engineer",
        company: "Tech Corp",
        period: "2021 - Present",
        description:
          "Leading development of microservices architecture and mentoring team of 5 developers.",
      },
      {
        title: "Software Engineer",
        company: "StartUp Inc",
        period: "2018 - 2021",
        description:
          "Built and maintained core features of the main product, improving performance by 40%.",
      },
      {
        title: "Junior Developer",
        company: "Digital Agency",
        period: "2016 - 2018",
        description: "Developed responsive web applications for various clients.",
      },
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        school: "Stanford University",
        year: "2012 - 2016",
      },
    ],
    certifications: [
      {
        name: "AWS Certified Solutions Architect",
        issuer: "Amazon Web Services",
        year: "2022",
      },
      {
        name: "React Professional Certificate",
        issuer: "Meta",
        year: "2021",
      },
    ],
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
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => onNavigate("network")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Network
        </Button>

        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <img
                src={user.image}
                alt={user.name}
                className="w-32 h-32 rounded-full object-cover"
              />
              <div className="flex-1">
                <h1 className="text-3xl mb-2">{user.name}</h1>
                <p className="text-xl text-gray-600 mb-3">{user.title}</p>
                <div className="flex flex-wrap gap-4 mb-4 text-gray-600">
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    <span>{user.company}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{user.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Joined {user.joinDate}</span>
                  </div>
                </div>
                <p className="text-gray-700 mb-4">{user.bio}</p>
                <div className="flex gap-3">
                  <Button
                    onClick={handleConnect}
                    className={
                      isConnected
                        ? "bg-gray-600 hover:bg-gray-700"
                        : "bg-green-600 hover:bg-green-700"
                    }
                  >
                    {isConnected ? (
                      <>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Connected
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Connect
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleMessage}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Message
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="experience">
              <TabsList>
                <TabsTrigger value="experience">Experience</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="certifications">Certifications</TabsTrigger>
              </TabsList>

              <TabsContent value="experience" className="space-y-4 mt-6">
                {user.experience.map((exp, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle>{exp.title}</CardTitle>
                      <CardDescription>
                        {exp.company} • {exp.period}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700">{exp.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="education" className="space-y-4 mt-6">
                {user.education.map((edu, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                          <GraduationCap className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="mb-1">{edu.degree}</h3>
                          <p className="text-gray-600">{edu.school}</p>
                          <p className="text-sm text-gray-500">{edu.year}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="certifications" className="space-y-4 mt-6">
                {user.certifications.map((cert, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100">
                          <Award className="h-6 w-6 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="mb-1">{cert.name}</h3>
                          <p className="text-gray-600">{cert.issuer}</p>
                          <p className="text-sm text-gray-500">{cert.year}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-700">{user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-700">{user.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Linkedin className="h-4 w-4 text-gray-500" />
                  <a
                    href={`https://${user.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:underline"
                  >
                    LinkedIn
                  </a>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Github className="h-4 w-4 text-gray-500" />
                  <a
                    href={`https://${user.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:underline"
                  >
                    GitHub
                  </a>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Globe className="h-4 w-4 text-gray-500" />
                  <a
                    href={`https://${user.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:underline"
                  >
                    Website
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
