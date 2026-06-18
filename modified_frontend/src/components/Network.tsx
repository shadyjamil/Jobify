import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { 
  Users,
  Search,
  UserPlus,
  MessageCircle,
  Building2,
  MapPin,
  Briefcase,
  ArrowLeft,
  Star,
  DollarSign,
  Clock,
  X,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface NetworkProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

export function Network({ isAuthenticated, onNavigate }: NetworkProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [showJobsDialog, setShowJobsDialog] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const handleConnect = () => {
    if (!checkAuth()) return;
    // Handle connection logic
  };

  const handleMessage = () => {
    if (!checkAuth()) return;
    onNavigate("messages");
  };

  const handleViewProfile = () => {
    if (!checkAuth()) return;
    onNavigate("view-profile");
  };

  const mockUsers = [
    {
      id: 1,
      name: "Sarah Johnson",
      title: "Senior Software Engineer",
      company: "Tech Corp",
      location: "San Francisco, CA",
      skills: ["React", "TypeScript", "Node.js"],
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
      connected: false,
    },
    {
      id: 2,
      name: "Michael Chen",
      title: "Product Manager",
      company: "Innovation Labs",
      location: "New York, NY",
      skills: ["Product Strategy", "Agile", "UX"],
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
      connected: true,
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      title: "UX Designer",
      company: "Design Studio",
      location: "Austin, TX",
      skills: ["Figma", "User Research", "Prototyping"],
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
      connected: false,
    },
    {
      id: 4,
      name: "David Kim",
      title: "Data Scientist",
      company: "Analytics Inc",
      location: "Seattle, WA",
      skills: ["Python", "Machine Learning", "SQL"],
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
      connected: false,
    },
  ];

  const mockCompanies = [
    {
      id: 1,
      name: "TechCorp Solutions",
      industry: "Technology",
      location: "San Francisco, CA",
      employees: "500-1000",
      openings: 12,
      logo: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=150&h=150&fit=crop",
      featured: true,
      jobs: [
        {
          id: 1,
          title: "Senior Full Stack Developer",
          type: "Full-time",
          location: "San Francisco, CA",
          salary: "$120k - $180k",
          posted: "2 days ago",
        },
        {
          id: 2,
          title: "DevOps Engineer",
          type: "Full-time",
          location: "Remote",
          salary: "$100k - $150k",
          posted: "1 week ago",
        },
        {
          id: 3,
          title: "Product Designer",
          type: "Full-time",
          location: "San Francisco, CA",
          salary: "$90k - $140k",
          posted: "3 days ago",
        },
      ],
    },
    {
      id: 2,
      name: "Innovation Labs",
      industry: "Research & Development",
      location: "Boston, MA",
      employees: "100-500",
      openings: 8,
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      featured: false,
      jobs: [
        {
          id: 1,
          title: "Research Scientist",
          type: "Full-time",
          location: "Boston, MA",
          salary: "$110k - $160k",
          posted: "1 day ago",
        },
        {
          id: 2,
          title: "Machine Learning Engineer",
          type: "Full-time",
          location: "Hybrid",
          salary: "$130k - $190k",
          posted: "5 days ago",
        },
      ],
    },
    {
      id: 3,
      name: "Design Studio Co",
      industry: "Creative Services",
      location: "Los Angeles, CA",
      employees: "50-100",
      openings: 5,
      logo: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=150&h=150&fit=crop",
      featured: true,
      jobs: [
        {
          id: 1,
          title: "Senior UI/UX Designer",
          type: "Full-time",
          location: "Los Angeles, CA",
          salary: "$85k - $130k",
          posted: "4 days ago",
        },
        {
          id: 2,
          title: "Creative Director",
          type: "Full-time",
          location: "Los Angeles, CA",
          salary: "$120k - $170k",
          posted: "1 week ago",
        },
      ],
    },
    {
      id: 4,
      name: "Global Finance Group",
      industry: "Finance",
      location: "New York, NY",
      employees: "1000+",
      openings: 15,
      logo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=150&h=150&fit=crop",
      featured: false,
      jobs: [
        {
          id: 1,
          title: "Financial Analyst",
          type: "Full-time",
          location: "New York, NY",
          salary: "$80k - $120k",
          posted: "2 days ago",
        },
        {
          id: 2,
          title: "Risk Manager",
          type: "Full-time",
          location: "New York, NY",
          salary: "$100k - $150k",
          posted: "3 days ago",
        },
        {
          id: 3,
          title: "Investment Banker",
          type: "Full-time",
          location: "New York, NY",
          salary: "$150k - $250k",
          posted: "1 week ago",
        },
      ],
    },
  ];

  const handleViewJobs = (company: any) => {
    if (!checkAuth()) return;
    setSelectedCompany(company);
    setShowJobsDialog(true);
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
      <div className="container mx-auto px-4 max-w-7xl">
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
          <h1 className="text-4xl mb-4">Professional Network</h1>
          <p className="text-xl text-gray-600">
            Connect with professionals and explore companies in your industry
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search for people, companies, or skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => checkAuth()}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="people" className="space-y-6">
          <TabsList>
            <TabsTrigger value="people">
              <Users className="h-4 w-4 mr-2" />
              People
            </TabsTrigger>
            <TabsTrigger value="companies">
              <Building2 className="h-4 w-4 mr-2" />
              Companies
            </TabsTrigger>
          </TabsList>

          <TabsContent value="people" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {mockUsers.map((user) => (
                <Card key={user.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      <Avatar>
                        <AvatarImage
                          src={user.image}
                          alt={user.name}
                          className="w-20 h-20 rounded-full object-cover"
                        />
                        <AvatarFallback className="w-20 h-20 rounded-full bg-gray-300 text-gray-500">
                          {user.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="text-lg mb-1">{user.name}</h3>
                        <p className="text-sm text-gray-600 mb-1">{user.title}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                          <Building2 className="h-3 w-3" />
                          <span>{user.company}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
                          <MapPin className="h-3 w-3" />
                          <span>{user.location}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {user.skills.slice(0, 3).map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          {user.connected ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleMessage}
                              className="flex-1"
                            >
                              <MessageCircle className="h-4 w-4 mr-1" />
                              Message
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={handleConnect}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              <UserPlus className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={handleViewProfile}>
                            View Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="companies" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {mockCompanies.map((company) => (
                <Card key={company.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      <img
                        src={company.logo}
                        alt={company.name}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg">{company.name}</h3>
                          {company.featured && (
                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{company.industry}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                          <MapPin className="h-3 w-3" />
                          <span>{company.location}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
                          <Users className="h-3 w-3" />
                          <span>{company.employees} employees</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-green-600 mb-3">
                          <Briefcase className="h-3 w-3" />
                          <span>{company.openings} open positions</span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => checkAuth()}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            Follow
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1" onClick={() => handleViewJobs(company)}>
                            View Jobs
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Jobs Dialog */}
        <Dialog open={showJobsDialog} onOpenChange={setShowJobsDialog}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Open Positions at {selectedCompany?.name}</DialogTitle>
              <DialogDescription>
                {selectedCompany?.jobs?.length || 0} available job openings
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              {selectedCompany?.jobs?.map((job: any) => (
                <div key={job.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{job.title}</h3>
                      <Badge variant="secondary" className="mt-1">{job.type}</Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span>{job.salary}</span>
                    </div>
                    <div className="flex items-center gap-1 col-span-2">
                      <Clock className="h-4 w-4" />
                      <span>Posted {job.posted}</span>
                    </div>
                  </div>
                  
                  <Button
                    size="sm"
                    onClick={() => checkAuth()}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Apply Now
                  </Button>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}