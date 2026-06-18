import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Target,
  Eye,
  Heart,
  Users,
  TrendingUp,
  Award,
  Zap,
  Shield,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { AnimatedContainer, FadeInSection, ScaleIn, StaggerContainer, StaggerItem } from "./AnimatedContainer";

interface AboutProps {
  onNavigate: (section: string) => void;
}

export function About({ onNavigate }: AboutProps) {
  const stats = [
    { value: "50K+", label: "Active Users" },
    { value: "100K+", label: "CVs Analyzed" },
    { value: "25K+", label: "Interviews Conducted" },
    { value: "98%", label: "Success Rate" },
  ];

  const values = [
    {
      icon: Heart,
      title: "User-Centric",
      description: "We put our users first, designing every feature with their success in mind.",
      color: "text-red-600",
      bg: "bg-red-100",
    },
    {
      icon: Sparkles,
      title: "Innovation",
      description: "Leveraging cutting-edge AI technology to transform the recruitment process.",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      icon: Shield,
      title: "Trust & Privacy",
      description: "Your data security and privacy are our top priorities.",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      icon: TrendingUp,
      title: "Continuous Growth",
      description: "We're constantly improving and adding new features based on user feedback.",
      color: "text-green-600",
      bg: "bg-green-100",
    },
  ];

  const team = [
    {
      name: "Sarah Johnson",
      role: "CEO & Co-Founder",
      description: "Former HR Director with 15 years of recruitment experience",
    },
    {
      name: "Michael Chen",
      role: "CTO & Co-Founder",
      description: "AI researcher and software architect passionate about solving real problems",
    },
    {
      name: "Emily Rodriguez",
      role: "Head of Product",
      description: "Product designer focused on creating intuitive user experiences",
    },
    {
      name: "David Kim",
      role: "Lead AI Engineer",
      description: "Machine learning expert specializing in natural language processing",
    },
  ];

  const achievements = [
    "Best AI Recruitment Platform 2024",
    "Top Rated by TechCrunch",
    "Featured on Forbes",
    "Winner of Innovation Award",
  ];

  return (
    <AnimatedContainer className="bg-gradient-to-br from-green-50 via-white to-emerald-50 py-20">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Hero Section */}
        <FadeInSection className="text-center mb-16">
          <Badge className="mb-4 bg-green-100 text-green-700 hover:bg-green-100">About Jobify</Badge>
          <h1 className="text-4xl lg:text-5xl mb-6">
            Transforming Recruitment with AI
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Jobify is on a mission to make recruitment smarter, faster, and more accessible for everyone.
            We're building the future of hiring with AI-powered tools that empower both job seekers and recruiters.
          </p>
        </FadeInSection>

        {/* Stats Section */}
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <StaggerItem key={index}>
              <ScaleIn delay={index * 0.1}>
                <Card className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="text-3xl mb-2">{stat.value}</div>
                    <p className="text-gray-600">{stat.label}</p>
                  </CardContent>
                </Card>
              </ScaleIn>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="border-2 border-green-200">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                To democratize access to professional recruitment tools by leveraging artificial intelligence,
                making the job search and hiring process more efficient, fair, and successful for everyone.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-emerald-200">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                <Eye className="h-6 w-6 text-emerald-600" />
              </div>
              <CardTitle>Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                To create a world where finding the right job or candidate is effortless, where AI assists
                in making better decisions, and where everyone has equal opportunities to succeed in their career.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Values Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl mb-4">Our Core Values</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do at Jobify
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-full ${value.bg} flex items-center justify-center mx-auto mb-4`}>
                    <value.icon className={`h-6 w-6 ${value.color}`} />
                  </div>
                  <CardTitle className="text-lg">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Story Section */}
        <Card className="mb-16 bg-gradient-to-br from-green-600 to-emerald-600 text-white">
          <CardContent className="p-8 md:p-12">
            <h2 className="text-3xl mb-6">Our Story</h2>
            <div className="space-y-4 text-white/90">
              <p>
                Jobify was founded in 2023 by a team of recruitment professionals and AI engineers who
                experienced firsthand the challenges of traditional hiring processes. We saw talented
                candidates struggling to showcase their skills and recruiters overwhelmed by the volume
                of applications.
              </p>
              <p>
                We knew there had to be a better way. By combining our expertise in recruitment, AI,
                and user experience design, we created Jobify - a platform that makes recruitment
                smarter, fairer, and more efficient.
              </p>
              <p>
                Today, Jobify serves thousands of job seekers and recruiters worldwide, helping them
                make better decisions and achieve their goals faster. But we're just getting started.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl mb-4">Meet Our Team</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              The passionate people behind Jobify
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center mx-auto mb-4">
                    <Users className="h-10 w-10 text-white" />
                  </div>
                  <CardTitle className="text-center text-lg">{member.name}</CardTitle>
                  <p className="text-center text-sm text-green-600">{member.role}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 text-center">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl mb-4">Recognition & Awards</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We're honored to be recognized by industry leaders
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((achievement, index) => (
              <Card key={index} className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
                <CardContent className="flex items-center gap-3 p-4">
                  <Award className="h-6 w-6 text-yellow-600 flex-shrink-0" />
                  <p className="text-sm">{achievement}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Why Choose Us */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Why Choose Jobify?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="mb-2">AI-Powered Intelligence</h3>
                  <p className="text-sm text-gray-600">
                    Advanced machine learning algorithms provide accurate insights and recommendations
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="mb-2">Comprehensive Features</h3>
                  <p className="text-sm text-gray-600">
                    From CV analysis to interview practice, everything you need in one platform
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="mb-2">User-Friendly Design</h3>
                  <p className="text-sm text-gray-600">
                    Intuitive interface that makes complex tasks simple and enjoyable
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="mb-2">Continuous Innovation</h3>
                  <p className="text-sm text-gray-600">
                    Regular updates and new features based on user feedback and industry trends
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-green-600 to-emerald-600 text-white text-center">
          <CardContent className="p-12">
            <Zap className="h-12 w-12 mx-auto mb-6" />
            <h2 className="text-3xl mb-4">Ready to Get Started?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of users who are already transforming their recruitment journey with Jobify
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => onNavigate("signup")}
              >
                Sign Up Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white text-white hover:bg-white/10"
                onClick={() => onNavigate("contact")}
              >
                Contact Us
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedContainer>
  );
}
