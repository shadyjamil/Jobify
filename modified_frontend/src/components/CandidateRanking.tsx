import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import {
  Trophy,
  Search,
  Filter,
  Star,
  TrendingUp,
  Award,
  Briefcase,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

export function CandidateRanking() {
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");

  const candidates = [
    {
      id: "1",
      name: "Sarah Johnson",
      position: "Senior Software Engineer",
      score: 92,
      status: "shortlisted",
      email: "sarah.j@email.com",
      phone: "+1 234 567 8901",
      location: "San Francisco, CA",
      experience: "8 years",
      education: "MS Computer Science",
      skills: ["React", "Node.js", "Python", "AWS"],
      strengths: ["Strong technical skills", "Excellent communication", "Leadership experience"],
      matchScore: {
        technical: 95,
        experience: 90,
        culture: 88,
        education: 92,
      },
      interviewScores: {
        technical: 90,
        behavioral: 88,
        cultural: 92,
      },
      appliedDate: "2024-10-15",
    },
    {
      id: "2",
      name: "Michael Chen",
      position: "Senior Software Engineer",
      score: 88,
      status: "interview",
      email: "m.chen@email.com",
      phone: "+1 234 567 8902",
      location: "Seattle, WA",
      experience: "7 years",
      education: "BS Computer Science",
      skills: ["Java", "Spring", "Docker", "Kubernetes"],
      strengths: ["System design expertise", "Team collaboration", "Problem solving"],
      matchScore: {
        technical: 90,
        experience: 85,
        culture: 88,
        education: 85,
      },
      interviewScores: {
        technical: 85,
        behavioral: 90,
        cultural: 88,
      },
      appliedDate: "2024-10-12",
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      position: "Senior Software Engineer",
      score: 85,
      status: "review",
      email: "emily.r@email.com",
      phone: "+1 234 567 8903",
      location: "Austin, TX",
      experience: "6 years",
      education: "BS Software Engineering",
      skills: ["Vue.js", "Python", "PostgreSQL", "Redis"],
      strengths: ["Quick learner", "Strong testing practices", "Agile methodology"],
      matchScore: {
        technical: 88,
        experience: 80,
        culture: 85,
        education: 82,
      },
      interviewScores: {
        technical: 82,
        behavioral: 85,
        cultural: 88,
      },
      appliedDate: "2024-10-10",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "shortlisted":
        return "bg-green-100 text-green-700";
      case "interview":
        return "bg-blue-100 text-blue-700";
      case "review":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "shortlisted":
        return <CheckCircle2 className="h-4 w-4" />;
      case "interview":
        return <Clock className="h-4 w-4" />;
      case "review":
        return <Eye className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const filteredCandidates =
    filterStatus === "all"
      ? candidates
      : candidates.filter((c) => c.status === filterStatus);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl mb-4">Dashboard</h1>
          <p className="text-xl text-gray-600">
            Evaluate and rank candidates efficiently with AI-powered insights
          </p>
        </div>

        {!selectedCandidate ? (
          <div className="space-y-6">
            {/* Filters and Search */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input placeholder="Search candidates..." className="pl-10" />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="md:w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Candidates</SelectItem>
                      <SelectItem value="shortlisted">Shortlisted</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="review">Under Review</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Export List
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Candidates</p>
                      <p className="text-2xl">{candidates.length}</p>
                    </div>
                    <Trophy className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Shortlisted</p>
                      <p className="text-2xl">
                        {candidates.filter((c) => c.status === "shortlisted").length}
                      </p>
                    </div>
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">In Interview</p>
                      <p className="text-2xl">
                        {candidates.filter((c) => c.status === "interview").length}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Avg Score</p>
                      <p className="text-2xl">
                        {Math.round(
                          candidates.reduce((sum, c) => sum + c.score, 0) /
                            candidates.length
                        )}
                      </p>
                    </div>
                    <Star className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Candidate List */}
            <div className="space-y-4">
              {filteredCandidates.map((candidate, index) => (
                <Card
                  key={candidate.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedCandidate(candidate.id)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white">
                          #{index + 1}
                        </div>
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="text-lg">
                            {candidate.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl">{candidate.name}</h3>
                            <Badge className={getStatusColor(candidate.status)}>
                              {getStatusIcon(candidate.status)}
                              <span className="ml-1 capitalize">{candidate.status}</span>
                            </Badge>
                          </div>
                          <p className="text-gray-600 mb-3">{candidate.position}</p>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Briefcase className="h-4 w-4" />
                              {candidate.experience}
                            </div>
                            <div className="flex items-center gap-1">
                              <GraduationCap className="h-4 w-4" />
                              {candidate.education}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {candidate.location}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl mb-1">{candidate.score}</div>
                        <p className="text-sm text-gray-600">Match Score</p>
                        <Progress value={candidate.score} className="w-24 h-2 mt-2" />
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex flex-wrap gap-2">
                        {candidate.skills.slice(0, 4).map((skill, idx) => (
                          <Badge key={idx} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 4 && (
                          <Badge variant="secondary">
                            +{candidate.skills.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={() => setSelectedCandidate(null)}>
                ← Back to List
              </Button>
            </div>

            {(() => {
              const candidate = candidates.find((c) => c.id === selectedCandidate)!;
              return (
                <>
                  {/* Candidate Header */}
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <Avatar className="h-20 w-20">
                            <AvatarFallback className="text-2xl">
                              {candidate.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h2 className="text-2xl mb-2">{candidate.name}</h2>
                            <p className="text-gray-600 mb-3">{candidate.position}</p>
                            <div className="flex flex-wrap gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-gray-500" />
                                {candidate.email}
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-gray-500" />
                                {candidate.phone}
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                {candidate.location}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-4xl mb-1">{candidate.score}</div>
                          <p className="text-sm text-gray-600 mb-2">Overall Match</p>
                          <Badge className={getStatusColor(candidate.status)}>
                            {candidate.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Match Breakdown */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Match Score Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-6">
                        {Object.entries(candidate.matchScore).map(([category, score]) => (
                          <div key={category}>
                            <div className="flex justify-between items-center mb-2">
                              <span className="capitalize">{category}</span>
                              <span className="text-sm">{score}%</span>
                            </div>
                            <Progress value={score} className="h-2" />
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Details Tabs */}
                  <Tabs defaultValue="profile">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="profile">Profile</TabsTrigger>
                      <TabsTrigger value="skills">Skills</TabsTrigger>
                      <TabsTrigger value="interviews">Interviews</TabsTrigger>
                      <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
                    </TabsList>

                    <TabsContent value="profile" className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Professional Profile</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Experience</p>
                              <p className="flex items-center gap-2">
                                <Briefcase className="h-4 w-4 text-gray-500" />
                                {candidate.experience}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Education</p>
                              <p className="flex items-center gap-2">
                                <GraduationCap className="h-4 w-4 text-gray-500" />
                                {candidate.education}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Applied Date</p>
                              <p>{new Date(candidate.appliedDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Location</p>
                              <p className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                {candidate.location}
                              </p>
                            </div>
                          </div>
                          <div className="pt-4 border-t">
                            <Button className="mr-3">
                              <Download className="h-4 w-4 mr-2" />
                              Download CV
                            </Button>
                            <Button variant="outline">View Full Profile</Button>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="skills" className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Skills & Expertise</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-3">
                            {candidate.skills.map((skill, idx) => (
                              <Badge key={idx} variant="secondary" className="text-sm py-2 px-4">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="interviews" className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Interview Performance</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {Object.entries(candidate.interviewScores).map(
                            ([type, score]) => (
                              <div key={type}>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="capitalize">{type} Interview</span>
                                  <span className="text-sm">{score}%</span>
                                </div>
                                <Progress value={score} className="h-2" />
                              </div>
                            )
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="evaluation" className="mt-6 space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Award className="h-5 w-5 text-green-600" />
                            Key Strengths
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {candidate.strengths.map((strength, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-3 p-3 bg-green-50 rounded-lg"
                            >
                              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                              <span>{strength}</span>
                            </div>
                          ))}
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-3">
                          <Button className="bg-green-600 hover:bg-green-700">
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Shortlist
                          </Button>
                          <Button className="bg-blue-600 hover:bg-blue-700">
                            Schedule Interview
                          </Button>
                          <Button variant="outline">Send Message</Button>
                          <Button variant="outline" className="text-red-600 hover:text-red-700">
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
