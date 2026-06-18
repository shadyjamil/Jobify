import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Mail, Lock, Github, Chrome, ArrowLeft } from "lucide-react";
import { Logo } from "./Logo";
import { login } from "../services/api";

interface LoginProps {
  onNavigate: (section: string) => void;
  onAuth: (section?: string, type?: "personal" | "business") => void;
}

export function Login({ onNavigate, onAuth }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await login(email, password);
const { token, accountTypeName } = response.data;
localStorage.setItem("token", token);
onAuth("home", accountTypeName === "0" ? "personal" : "business");
    } catch (err: any) {
      setError(err?.response?.data?.message || "البريد الإلكتروني أو كلمة المرور غلط!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex flex-col">
      <div className="container mx-auto px-4 py-12 flex-1 flex flex-col">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("home")}
          className="self-start mb-6 hover:text-green-600"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <div className="max-w-md mx-auto w-full">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Logo className="h-16 w-16 text-green-600" />
            </div>
            <h1 className="text-3xl mb-2">Welcome Back to Jobify</h1>
            <p className="text-gray-600">Sign in to continue your journey</p>
          </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-md">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <label htmlFor="remember" className="text-sm cursor-pointer">
                    Remember me
                  </label>
                </div>
                <button type="button" className="text-sm text-green-600 hover:underline">
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                {loading ? "جاري تسجيل الدخول..." : "Sign In"}
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><Separator /></div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" type="button"><Chrome className="h-4 w-4 mr-2" />Google</Button>
              <Button variant="outline" type="button"><Github className="h-4 w-4 mr-2" />GitHub</Button>
            </div>

            <div className="mt-6 text-center text-sm">
              Don't have an account?{" "}
              <button onClick={() => onNavigate("signup")} className="text-green-600 hover:underline">
                Sign up
              </button>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}
