import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { ArrowLeft, Plus, Trash2, Save, Upload } from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface EditProfileProps {
  isAuthenticated: boolean;
  userType: "personal" | "business";
  onNavigate: (section: string) => void;
}

export function EditProfile({ isAuthenticated, userType, onNavigate }: EditProfileProps) {
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  // Personal Profile Data
  const [personalData, setPersonalData] = useState({
    name: "Ahmed Hassan",
    bio: "Full Stack Developer | React & Node.js Expert",
    about: "Passionate software developer with 5+ years of experience in building scalable web applications. Specialized in modern JavaScript frameworks and cloud technologies.",
    location: "Cairo, Egypt",
    email: "ahmed.hassan@email.com",
    phone: "+20 123 456 7890",
    website: "www.ahmedhassan.dev",
    linkedin: "linkedin.com/in/ahmedhassan",
    github: "github.com/ahmedhassan",
    twitter: "twitter.com/ahmedhassan",
  });

  const [skills, setSkills] = useState(["React", "Node.js", "TypeScript", "AWS", "MongoDB"]);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState([
    {
      id: "1",
      title: "Senior Full Stack Developer",
      company: "Tech Solutions Inc.",
      period: "2021 - Present",
      description: "Leading development team in building enterprise web applications",
    },
    {
      id: "2",
      title: "Full Stack Developer",
      company: "Digital Agency",
      period: "2019 - 2021",
      description: "Developed and maintained multiple client projects",
    },
  ]);

  const [education, setEducation] = useState([
    {
      id: "1",
      degree: "Bachelor of Computer Science",
      institution: "Cairo University",
      year: "2019",
      description: "Graduated with honors, GPA: 3.8/4.0",
    },
  ]);

  // Company Profile Data
  const [companyData, setCompanyData] = useState({
    name: "Tech Solutions Inc.",
    bio: "Leading Software Development Company",
    about: "We are a dynamic software development company specializing in cutting-edge web and mobile solutions. Our team of expert developers delivers innovative products that drive business growth.",
    industry: "Technology",
    founded: "2015",
    size: "50-100 employees",
    location: "Cairo, Egypt",
    email: "info@techsolutions.com",
    phone: "+20 123 456 7890",
    website: "www.techsolutions.com",
  });

  const [specializations, setSpecializations] = useState(["Web Development", "Mobile Apps", "Cloud Solutions", "AI & ML"]);
  const [newSpecialization, setNewSpecialization] = useState("");

  const [benefits, setBenefits] = useState([
    { id: "1", title: "Health Insurance", description: "Comprehensive medical coverage" },
    { id: "2", title: "Remote Work", description: "Flexible work-from-home options" },
    { id: "3", title: "Learning Budget", description: "Annual budget for courses and conferences" },
  ]);

  const addSkill = () => {
    if (!checkAuth()) return;
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    if (!checkAuth()) return;
    setSkills(skills.filter(s => s !== skill));
  };

  const addSpecialization = () => {
    if (!checkAuth()) return;
    if (newSpecialization.trim() && !specializations.includes(newSpecialization.trim())) {
      setSpecializations([...specializations, newSpecialization.trim()]);
      setNewSpecialization("");
    }
  };

  const removeSpecialization = (spec: string) => {
    if (!checkAuth()) return;
    setSpecializations(specializations.filter(s => s !== spec));
  };

  const addExperience = () => {
    if (!checkAuth()) return;
    setExperiences([
      ...experiences,
      {
        id: Date.now().toString(),
        title: "",
        company: "",
        period: "",
        description: "",
      },
    ]);
  };

  const removeExperience = (id: string) => {
    if (!checkAuth()) return;
    setExperiences(experiences.filter(exp => exp.id !== id));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    if (!checkAuth()) return;
    setExperiences(experiences.map(exp =>
      exp.id === id ? { ...exp, [field]: value } : exp
    ));
  };

  const addEducation = () => {
    if (!checkAuth()) return;
    setEducation([
      ...education,
      {
        id: Date.now().toString(),
        degree: "",
        institution: "",
        year: "",
        description: "",
      },
    ]);
  };

  const removeEducation = (id: string) => {
    if (!checkAuth()) return;
    setEducation(education.filter(edu => edu.id !== id));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    if (!checkAuth()) return;
    setEducation(education.map(edu =>
      edu.id === id ? { ...edu, [field]: value } : edu
    ));
  };

  const addBenefit = () => {
    if (!checkAuth()) return;
    setBenefits([
      ...benefits,
      {
        id: Date.now().toString(),
        title: "",
        description: "",
      },
    ]);
  };

  const removeBenefit = (id: string) => {
    if (!checkAuth()) return;
    setBenefits(benefits.filter(b => b.id !== id));
  };

  const updateBenefit = (id: string, field: string, value: string) => {
    if (!checkAuth()) return;
    setBenefits(benefits.map(b =>
      b.id === id ? { ...b, [field]: value } : b
    ));
  };

  const handleSave = () => {
    if (!checkAuth()) return;
    // Save logic here
    alert("Profile updated successfully!");
    onNavigate(userType === "personal" ? "personal-profile" : "company-profile");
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

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(userType === "personal" ? "personal-profile" : "company-profile")}
            className="mb-4 hover:text-green-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Profile
          </Button>

          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl mb-2">Edit Profile</h1>
              <p className="text-xl text-gray-600">
                Update your {userType === "personal" ? "personal" : "company"} information
              </p>
            </div>
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Update your {userType === "personal" ? "name and bio" : "company name and tagline"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  {userType === "personal" ? "Full Name" : "Company Name"}
                </Label>
                <Input
                  id="name"
                  value={userType === "personal" ? personalData.name : companyData.name}
                  onChange={(e) => {
                    if (userType === "personal") {
                      setPersonalData({ ...personalData, name: e.target.value });
                    } else {
                      setCompanyData({ ...companyData, name: e.target.value });
                    }
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">
                  {userType === "personal" ? "Professional Bio" : "Company Tagline"}
                </Label>
                <Input
                  id="bio"
                  value={userType === "personal" ? personalData.bio : companyData.bio}
                  onChange={(e) => {
                    if (userType === "personal") {
                      setPersonalData({ ...personalData, bio: e.target.value });
                    } else {
                      setCompanyData({ ...companyData, bio: e.target.value });
                    }
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profilePhoto">Profile Photo</Label>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center text-2xl">
                    {userType === "personal" ? "AH" : "TS"}
                  </div>
                  <Button variant="outline" size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload New Photo
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* About Section */}
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
              <CardDescription>
                Tell others about yourself {userType === "business" && "and your company"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="about">Description</Label>
                <Textarea
                  id="about"
                  value={userType === "personal" ? personalData.about : companyData.about}
                  onChange={(e) => {
                    if (userType === "personal") {
                      setPersonalData({ ...personalData, about: e.target.value });
                    } else {
                      setCompanyData({ ...companyData, about: e.target.value });
                    }
                  }}
                  className="min-h-[120px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userType === "personal" ? personalData.email : companyData.email}
                    onChange={(e) => {
                      if (userType === "personal") {
                        setPersonalData({ ...personalData, email: e.target.value });
                      } else {
                        setCompanyData({ ...companyData, email: e.target.value });
                      }
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={userType === "personal" ? personalData.phone : companyData.phone}
                    onChange={(e) => {
                      if (userType === "personal") {
                        setPersonalData({ ...personalData, phone: e.target.value });
                      } else {
                        setCompanyData({ ...companyData, phone: e.target.value });
                      }
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={userType === "personal" ? personalData.location : companyData.location}
                    onChange={(e) => {
                      if (userType === "personal") {
                        setPersonalData({ ...personalData, location: e.target.value });
                      } else {
                        setCompanyData({ ...companyData, location: e.target.value });
                      }
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={userType === "personal" ? personalData.website : companyData.website}
                    onChange={(e) => {
                      if (userType === "personal") {
                        setPersonalData({ ...personalData, website: e.target.value });
                      } else {
                        setCompanyData({ ...companyData, website: e.target.value });
                      }
                    }}
                  />
                </div>
              </div>

              {userType === "business" && (
                <div className="grid md:grid-cols-2 gap-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input
                      id="industry"
                      value={companyData.industry}
                      onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="founded">Founded Year</Label>
                    <Input
                      id="founded"
                      value={companyData.founded}
                      onChange={(e) => setCompanyData({ ...companyData, founded: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="size">Company Size</Label>
                    <Input
                      id="size"
                      value={companyData.size}
                      onChange={(e) => setCompanyData({ ...companyData, size: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Social Links (Personal Only) */}
          {userType === "personal" && (
            <Card>
              <CardHeader>
                <CardTitle>Social Links</CardTitle>
                <CardDescription>
                  Add your professional social media profiles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      placeholder="linkedin.com/in/username"
                      value={personalData.linkedin}
                      onChange={(e) => setPersonalData({ ...personalData, linkedin: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="github">GitHub</Label>
                    <Input
                      id="github"
                      placeholder="github.com/username"
                      value={personalData.github}
                      onChange={(e) => setPersonalData({ ...personalData, github: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter / X</Label>
                    <Input
                      id="twitter"
                      placeholder="twitter.com/username"
                      value={personalData.twitter}
                      onChange={(e) => setPersonalData({ ...personalData, twitter: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Skills or Specializations */}
          <Card>
            <CardHeader>
              <CardTitle>{userType === "personal" ? "Skills" : "Specializations"}</CardTitle>
              <CardDescription>
                Add your {userType === "personal" ? "technical and professional skills" : "company's areas of expertise"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder={`Add ${userType === "personal" ? "skill" : "specialization"}...`}
                  value={userType === "personal" ? newSkill : newSpecialization}
                  onChange={(e) => {
                    if (userType === "personal") {
                      setNewSkill(e.target.value);
                    } else {
                      setNewSpecialization(e.target.value);
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (userType === "personal") {
                        addSkill();
                      } else {
                        addSpecialization();
                      }
                    }
                  }}
                />
                <Button
                  onClick={userType === "personal" ? addSkill : addSpecialization}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(userType === "personal" ? skills : specializations).map((item) => (
                  <Badge key={item} variant="secondary" className="gap-2">
                    {item}
                    <button
                      onClick={() =>
                        userType === "personal" ? removeSkill(item) : removeSpecialization(item)
                      }
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Experience (Personal Only) */}
          {userType === "personal" && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Experience</CardTitle>
                    <CardDescription>Add your work experience</CardDescription>
                  </div>
                  <Button onClick={addExperience} variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Experience
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {experiences.map((exp, index) => (
                  <div key={exp.id} className="space-y-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">Experience {index + 1}</h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeExperience(exp.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Job Title</Label>
                        <Input
                          value={exp.title}
                          onChange={(e) => updateExperience(exp.id, "title", e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Period</Label>
                      <Input
                        placeholder="e.g., 2020 - Present"
                        value={exp.period}
                        onChange={(e) => updateExperience(exp.id, "period", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={exp.description}
                        onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Education (Personal Only) */}
          {userType === "personal" && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Education</CardTitle>
                    <CardDescription>Add your educational background</CardDescription>
                  </div>
                  <Button onClick={addEducation} variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Education
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {education.map((edu, index) => (
                  <div key={edu.id} className="space-y-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">Education {index + 1}</h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeEducation(edu.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Institution</Label>
                        <Input
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Input
                        placeholder="e.g., 2019"
                        value={edu.year}
                        onChange={(e) => updateEducation(edu.id, "year", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={edu.description}
                        onChange={(e) => updateEducation(edu.id, "description", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Benefits (Business Only) */}
          {userType === "business" && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Benefits & Perks</CardTitle>
                    <CardDescription>What you offer to your employees</CardDescription>
                  </div>
                  <Button onClick={addBenefit} variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Benefit
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div key={benefit.id} className="space-y-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">Benefit {index + 1}</h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBenefit(benefit.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label>Benefit Title</Label>
                      <Input
                        value={benefit.title}
                        onChange={(e) => updateBenefit(benefit.id, "title", e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={benefit.description}
                        onChange={(e) => updateBenefit(benefit.id, "description", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Save Button */}
          <div className="flex justify-end gap-3 pt-6 pb-12">
            <Button variant="outline" onClick={() => onNavigate(userType === "personal" ? "personal-profile" : "company-profile")}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}