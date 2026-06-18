import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  MapPin,
  Mail,
  Phone,
  Linkedin,
  Github,
  Globe,
  Plus,
  Trash2,
  Save,
  Upload,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Briefcase,
  GraduationCap,
  ArrowLeft,
  Edit,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface PersonalProfileProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

interface Post {
  id: string;
  content: string;
  image?: string;
  timestamp: Date;
  likes: number;
  comments: number;
}

export function PersonalProfile({ isAuthenticated, onNavigate }: PersonalProfileProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newPost, setNewPost] = useState("");

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const [formData, setFormData] = useState({
    fullName: "Sarah Johnson",
    title: "Senior Product Designer",
    location: "San Francisco, CA",
    email: "sarah.johnson@example.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/sarahjohnson",
    github: "github.com/sarahjohnson",
    website: "sarahjohnson.com",
    bio: "Passionate product designer with 8+ years of experience creating user-centered digital experiences. I love solving complex problems through design thinking and collaboration.",
  });

  const [skills, setSkills] = useState([
    "UI/UX Design",
    "Figma",
    "Adobe XD",
    "Prototyping",
    "User Research",
    "Design Systems",
    "Wireframing",
    "HTML/CSS",
  ]);

  const [experiences, setExperiences] = useState([
    {
      title: "Senior Product Designer",
      company: "Tech Innovations Inc",
      period: "2021 - Present",
      description: "Leading design initiatives for mobile and web applications, managing a team of 4 designers.",
    },
    {
      title: "Product Designer",
      company: "Digital Solutions Co",
      period: "2018 - 2021",
      description: "Designed and shipped multiple product features used by over 1M users.",
    },
  ]);

  const [education, setEducation] = useState([
    {
      degree: "Master of Design",
      school: "Rhode Island School of Design",
      year: "2016 - 2018",
    },
    {
      degree: "Bachelor of Fine Arts",
      school: "University of Arts",
      year: "2012 - 2016",
    },
  ]);

  const [posts, setPosts] = useState<Post[]>([
    {
      id: "1",
      content: "Just finished an amazing project! Excited to share some insights on design systems and how they can transform your workflow. What's your favorite design tool?",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 24,
      comments: 8,
    },
    {
      id: "2",
      content: "Looking forward to attending the UX Summit next week. Anyone else going? Would love to connect!",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      likes: 15,
      comments: 5,
    },
  ]);

  const handleInputChange = (e: any) => {
    if (!checkAuth()) return;
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSave = () => {
    if (!checkAuth()) return;
    setIsEditing(false);
  };

  const handleCreatePost = () => {
    if (!checkAuth()) return;
    if (!newPost.trim()) return;
    
    const post: Post = {
      id: Date.now().toString(),
      content: newPost,
      timestamp: new Date(),
      likes: 0,
      comments: 0,
    };
    
    setPosts([post, ...posts]);
    setNewPost("");
  };

  const handleDeletePost = (postId: string) => {
    if (!checkAuth()) return;
    setPosts(posts.filter(post => post.id !== postId));
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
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
        
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center md:items-start gap-4">
                <Avatar className="h-32 w-32">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-green-100 text-green-600 text-3xl">
                    AH
                  </AvatarFallback>
                </Avatar>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onNavigate("edit-profile")}
                  className="border-green-600 text-green-600 hover:bg-green-50"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </div>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                  <div>
                    <h1 className="text-3xl mb-1">{formData.fullName}</h1>
                    <p className="text-xl text-gray-600 mb-2">{formData.title}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{formData.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{formData.email}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4 md:mt-0">
                    {isEditing ? (
                      <>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSave}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Save
                        </Button>
                      </>
                    ) : (
                      <Button
                        onClick={() => {
                          if (checkAuth()) setIsEditing(true);
                        }}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Edit Profile
                      </Button>
                    )}
                  </div>
                </div>
                
                <p className="text-gray-700 mb-4">{formData.bio}</p>
                
                <div className="flex flex-wrap gap-2">
                  {skills.slice(0, 6).map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                  {skills.length > 6 && (
                    <Badge variant="outline">+{skills.length - 6} more</Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div className="space-y-6">
            {/* About */}
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{formData.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Linkedin className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.linkedin}`} className="text-green-600 hover:underline">
                    LinkedIn
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Github className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.github}`} className="text-green-600 hover:underline">
                    GitHub
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.website}`} className="text-green-600 hover:underline">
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
                  {skills.map((skill, index) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Experience Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Experience
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {experiences.map((exp, index) => (
                  <div key={index} className="border-l-2 border-green-600 pl-4">
                    <h4 className="font-semibold">{exp.title}</h4>
                    <p className="text-sm text-gray-600">{exp.company}</p>
                    <p className="text-xs text-gray-500">{exp.period}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Education Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Education
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index}>
                    <h4 className="font-semibold text-sm">{edu.degree}</h4>
                    <p className="text-sm text-gray-600">{edu.school}</p>
                    <p className="text-xs text-gray-500">{edu.year}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Posts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Post */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" />
                    <AvatarFallback>{formData.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={newPost}
                      onChange={(e) => setNewPost(e.target.value)}
                      className="min-h-[80px] mb-3"
                      onClick={() => checkAuth()}
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={handleCreatePost}
                        className="bg-green-600 hover:bg-green-700"
                        disabled={!newPost.trim()}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Post
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Posts List */}
            <div className="space-y-4">
              {posts.map((post) => (
                <Card key={post.id}>
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <Avatar>
                        <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" />
                        <AvatarFallback>{formData.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{formData.fullName}</h4>
                            <p className="text-sm text-gray-500">{formData.title}</p>
                            <p className="text-xs text-gray-400">{formatTimeAgo(post.timestamp)}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 className="h-4 w-4 text-gray-400" />
                          </Button>
                        </div>
                        
                        <p className="text-gray-700 mb-4">{post.content}</p>
                        
                        {post.image && (
                          <img
                            src={post.image}
                            alt="Post"
                            className="rounded-lg w-full mb-4"
                          />
                        )}
                        
                        <div className="flex items-center gap-6 pt-3 border-t">
                          <Button variant="ghost" size="sm" onClick={() => checkAuth()}>
                            <Heart className="h-4 w-4 mr-2" />
                            {post.likes}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => checkAuth()}>
                            <MessageCircle className="h-4 w-4 mr-2" />
                            {post.comments}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => checkAuth()}>
                            <Share2 className="h-4 w-4 mr-2" />
                            Share
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}