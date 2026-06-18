import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  ArrowLeft,
  Search,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  Star,
  TrendingUp,
  Users,
  Target,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface DashboardProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

interface Candidate {
  id: string;
  name: string;
  position: string;
  level: "expert" | "intermediate" | "beginner";
  email: string;
  phone: string;
  location: string;
  experience: string;
  skills: string[];
  score: number;
  applied: Date;
}

export function Dashboard({ isAuthenticated, onNavigate }: DashboardProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<"all" | "expert" | "intermediate" | "beginner">("all");

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const [candidates] = useState<Candidate[]>([
    {
      id: "1",
      name: "Sarah Johnson",
      position: "Senior Full Stack Developer",
      level: "expert",
      email: "sarah.j@email.com",
      phone: "+1 234 567 8901",
      location: "San Francisco, CA",
      experience: "8 years",
      skills: ["React", "Node.js", "Python", "AWS", "Docker"],
      score: 95,
      applied: new Date(2024, 0, 25),
    },
    {
      id: "2",
      name: "Michael Chen",
      position: "DevOps Engineer",
      level: "expert",
      email: "michael.c@email.com",
      phone: "+1 234 567 8902",
      location: "Seattle, WA",
      experience: "7 years",
      skills: ["Kubernetes", "AWS", "Terraform", "CI/CD", "Python"],
      score: 92,
      applied: new Date(2024, 0, 24),
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      position: "Product Designer",
      level: "expert",
      email: "emily.r@email.com",
      phone: "+1 234 567 8903",
      location: "New York, NY",
      experience: "6 years",
      skills: ["Figma", "UI/UX", "Design Systems", "Prototyping", "User Research"],
      score: 90,
      applied: new Date(2024, 0, 23),
    },
    {
      id: "4",
      name: "David Kim",
      position: "Frontend Developer",
      level: "intermediate",
      email: "david.k@email.com",
      phone: "+1 234 567 8904",
      location: "Austin, TX",
      experience: "4 years",
      skills: ["React", "TypeScript", "CSS", "JavaScript", "Git"],
      score: 82,
      applied: new Date(2024, 0, 22),
    },
    {
      id: "5",
      name: "Jessica Martinez",
      position: "Backend Developer",
      level: "intermediate",
      email: "jessica.m@email.com",
      phone: "+1 234 567 8905",
      location: "Chicago, IL",
      experience: "3 years",
      skills: ["Node.js", "PostgreSQL", "Express", "MongoDB", "REST APIs"],
      score: 78,
      applied: new Date(2024, 0, 21),
    },
    {
      id: "6",
      name: "Alex Thompson",
      position: "Data Analyst",
      level: "intermediate",
      email: "alex.t@email.com",
      phone: "+1 234 567 8906",
      location: "Boston, MA",
      experience: "3.5 years",
      skills: ["Python", "SQL", "Tableau", "Data Visualization", "Excel"],
      score: 80,
      applied: new Date(2024, 0, 20),
    },
    {
      id: "7",
      name: "Ryan Wilson",
      position: "Junior Frontend Developer",
      level: "beginner",
      email: "ryan.w@email.com",
      phone: "+1 234 567 8907",
      location: "Los Angeles, CA",
      experience: "1 year",
      skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
      score: 65,
      applied: new Date(2024, 0, 19),
    },
    {
      id: "8",
      name: "Sophie Anderson",
      position: "Junior UI Designer",
      level: "beginner",
      email: "sophie.a@email.com",
      phone: "+1 234 567 8908",
      location: "Portland, OR",
      experience: "1.5 years",
      skills: ["Figma", "Adobe XD", "UI Design", "Wireframing", "Prototyping"],
      score: 68,
      applied: new Date(2024, 0, 18),
    },
    {
      id: "9",
      name: "James Brown",
      position: "Junior Backend Developer",
      level: "beginner",
      email: "james.b@email.com",
      phone: "+1 234 567 8909",
      location: "Denver, CO",
      experience: "1 year",
      skills: ["Python", "Django", "MySQL", "REST APIs", "Git"],
      score: 62,
      applied: new Date(2024, 0, 17),
    },
  ]);

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesLevel = selectedLevel === "all" || candidate.level === selectedLevel;
    
    return matchesSearch && matchesLevel;
  });

  const expertCandidates = filteredCandidates.filter(c => c.level === "expert");
  const intermediateCandidates = filteredCandidates.filter(c => c.level === "intermediate");
  const beginnerCandidates = filteredCandidates.filter(c => c.level === "beginner");

  const getLevelColor = (level: string) => {
    switch (level) {
      case "expert":
        return "bg-green-100 text-green-700 border-green-300";
      case "intermediate":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "beginner":
        return "bg-purple-100 text-purple-700 border-purple-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "expert":
        return <Award className="h-4 w-4" />;
      case "intermediate":
        return <TrendingUp className="h-4 w-4" />;
      case "beginner":
        return <Target className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const CandidateCard = ({ candidate }: { candidate: Candidate }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src="" />
            <AvatarFallback className="bg-green-100 text-green-600">
              {candidate.name.split(" ").map(n => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-lg">{candidate.name}</h3>
                <p className="text-sm text-gray-600">{candidate.position}</p>
              </div>
              <Badge className={`${getLevelColor(candidate.level)} flex items-center gap-1`}>
                {getLevelIcon(candidate.level)}
                {candidate.level.charAt(0).toUpperCase() + candidate.level.slice(1)}
              </Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {candidate.location}
              </div>
              <div className="flex items-center gap-1">
                <Briefcase className="h-4 w-4" />
                {candidate.experience} experience
              </div>
              <div className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {candidate.email}
              </div>
              <div className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {candidate.phone}
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-3">
              {candidate.skills.map((skill, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-semibold">Score: {candidate.score}/100</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => checkAuth()}>
                  View Profile
                </Button>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => checkAuth()}>
                  Schedule Interview
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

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

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("home")}
            className="mb-4 hover:text-green-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-4xl mb-2">Candidate Dashboard</h1>
              <p className="text-xl text-gray-600">
                Manage and review your applicants by experience level
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Candidates</p>
                  <p className="text-3xl font-bold">{candidates.length}</p>
                </div>
                <Users className="h-10 w-10 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Experts</p>
                  <p className="text-3xl font-bold text-green-600">
                    {candidates.filter(c => c.level === "expert").length}
                  </p>
                </div>
                <Award className="h-10 w-10 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Intermediate</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {candidates.filter(c => c.level === "intermediate").length}
                  </p>
                </div>
                <TrendingUp className="h-10 w-10 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Beginners</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {candidates.filter(c => c.level === "beginner").length}
                  </p>
                </div>
                <Target className="h-10 w-10 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search candidates by name, position, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={selectedLevel === "all" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("all")}
                  className={selectedLevel === "all" ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  All
                </Button>
                <Button
                  variant={selectedLevel === "expert" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("expert")}
                  className={selectedLevel === "expert" ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  <Award className="h-4 w-4 mr-2" />
                  Expert
                </Button>
                <Button
                  variant={selectedLevel === "intermediate" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("intermediate")}
                  className={selectedLevel === "intermediate" ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Intermediate
                </Button>
                <Button
                  variant={selectedLevel === "beginner" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("beginner")}
                  className={selectedLevel === "beginner" ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  <Target className="h-4 w-4 mr-2" />
                  Beginner
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Candidates Tabs */}
        <Tabs defaultValue="all">
          <TabsList className="mb-6">
            <TabsTrigger value="all">All Candidates ({filteredCandidates.length})</TabsTrigger>
            <TabsTrigger value="expert">Experts ({expertCandidates.length})</TabsTrigger>
            <TabsTrigger value="intermediate">Intermediate ({intermediateCandidates.length})</TabsTrigger>
            <TabsTrigger value="beginner">Beginners ({beginnerCandidates.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {filteredCandidates.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No candidates found</p>
                </CardContent>
              </Card>
            ) : (
              filteredCandidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))
            )}
          </TabsContent>

          <TabsContent value="expert" className="space-y-4">
            {expertCandidates.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center text-gray-500">
                  <Award className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No expert candidates found</p>
                </CardContent>
              </Card>
            ) : (
              expertCandidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))
            )}
          </TabsContent>

          <TabsContent value="intermediate" className="space-y-4">
            {intermediateCandidates.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center text-gray-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No intermediate candidates found</p>
                </CardContent>
              </Card>
            ) : (
              intermediateCandidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))
            )}
          </TabsContent>

          <TabsContent value="beginner" className="space-y-4">
            {beginnerCandidates.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center text-gray-500">
                  <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No beginner candidates found</p>
                </CardContent>
              </Card>
            ) : (
              beginnerCandidates.map(candidate => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
