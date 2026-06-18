import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  MapPin,
  Mail,
  Phone,
  Globe,
  Users,
  Building2,
  Calendar,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Trash2,
  Upload,
  Save,
  Linkedin,
  Twitter,
  ArrowLeft,
  Edit,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface CompanyProfileProps {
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

export function CompanyProfile({ isAuthenticated, onNavigate }: CompanyProfileProps) {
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
    companyName: "Tech Innovations Inc",
    industry: "Technology & Software",
    companySize: "500-1000 employees",
    founded: "2015",
    location: "San Francisco, CA",
    email: "contact@techinnovations.com",
    phone: "+1 (555) 987-6543",
    website: "techinnovations.com",
    linkedin: "linkedin.com/company/techinnovations",
    twitter: "twitter.com/techinnovations",
    description: "We're a leading technology company dedicated to building innovative solutions that transform businesses. Our team of talented engineers and designers work together to create products that make a difference in people's lives.",
    mission: "To empower businesses through cutting-edge technology and innovative solutions.",
    vision: "Becoming the most trusted technology partner for businesses worldwide.",
  });

  const [specialties, setSpecialties] = useState([
    "Cloud Computing",
    "AI & Machine Learning",
    "Mobile Development",
    "Web Applications",
    "DevOps",
    "Data Analytics",
  ]);

  const [benefits, setBenefits] = useState([
    "Health Insurance",
    "Remote Work",
    "Professional Development",
    "Stock Options",
    "Flexible Hours",
    "Team Building Events",
  ]);

  const [posts, setPosts] = useState<Post[]>([
    {
      id: "1",
      content: "We're excited to announce the launch of our new AI-powered analytics platform! This has been months in the making and we can't wait to share it with you. Stay tuned for more updates! 🚀",
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      likes: 142,
      comments: 28,
    },
    {
      id: "2",
      content: "Join us at TechCon 2024! Our team will be presenting our latest innovations in cloud computing. Looking forward to connecting with industry leaders and innovators.",
      timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
      likes: 89,
      comments: 15,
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
        
        {/* Company Header */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center md:items-start gap-4">
                <Avatar className="h-32 w-32">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-green-100 text-green-600 text-3xl">
                    TS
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
                    <h1 className="text-3xl mb-1">{formData.companyName}</h1>
                    <p className="text-xl text-gray-600 mb-2">{formData.industry}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{formData.companySize}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{formData.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>Founded {formData.founded}</span>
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
                
                <p className="text-gray-700 mb-4">{formData.description}</p>
                
                <div className="flex flex-wrap gap-2">
                  {specialties.map((specialty, index) => (
                    <Badge key={index} variant="secondary">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span>{formData.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{formData.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.website}`} className="text-green-600 hover:underline">
                    {formData.website}
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card>
              <CardHeader>
                <CardTitle>Social Media</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Linkedin className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.linkedin}`} className="text-green-600 hover:underline">
                    LinkedIn
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Twitter className="h-4 w-4 text-gray-500" />
                  <a href={`https://${formData.twitter}`} className="text-green-600 hover:underline">
                    Twitter
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Specialties */}
            <Card>
              <CardHeader>
                <CardTitle>Specialties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {specialties.map((specialty, index) => (
                    <Badge key={index} variant="secondary">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Benefits */}
            <Card>
              <CardHeader>
                <CardTitle>Employee Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {benefits.map((benefit, index) => (
                    <Badge key={index} variant="outline" className="border-green-600 text-green-600">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Mission & Vision */}
            <Card>
              <CardHeader>
                <CardTitle>Mission & Vision</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-2">Mission</h4>
                  <p className="text-sm text-gray-600">{formData.mission}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-2">Vision</h4>
                  <p className="text-sm text-gray-600">{formData.vision}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Posts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Post */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <Avatar className="rounded-lg">
                    <AvatarImage src="https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop" />
                    <AvatarFallback className="rounded-lg">
                      <Building2 className="h-8 w-8" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share company updates, news, or opportunities..."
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
                      <Avatar className="rounded-lg">
                        <AvatarImage src="https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop" />
                        <AvatarFallback className="rounded-lg">
                          <Building2 className="h-8 w-8" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">{formData.companyName}</h4>
                            <p className="text-sm text-gray-500">{formData.industry}</p>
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