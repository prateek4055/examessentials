import { signInWithGoogle } from "@/lib/googleSignIn";
import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, ArrowLeft, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

const registerSchema = z.object({
  email: z.string().email("Please enter a valid email").max(255),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

const Auth = () => {
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, user } = useAuth();
  const { toast } = useToast();

  const requested = searchParams.get("redirect") || "/";
  const redirectPath = /^\/(?![\\/])/.test(requested) && !/[\x00-\x1f]/.test(requested)
    ? requested : "/";
  const [googleBusy, setGoogleBusy] = useState(false);
  const handleGoogle = async () => {
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch {
      toast({ title: "Google sign-in failed", description: "Please try again or sign in with email.", variant: "destructive" });
      setGoogleBusy(false);
    }
  };

  // Redirect if already logged in
  useEffect(() => {
     if (user) {
        navigate(redirectPath, { replace: true });
     }
  }, [user, navigate, redirectPath]);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginFormData) => {
    const { error } = await signIn(data.email, data.password);
    if (error) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Welcome back!",
        description: "You have been logged in successfully.",
      });
      // Navigation happens in useEffect
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    const { error } = await signUp(data.email, data.password, data.name);
    if (error) {
      toast({
        title: "Registration Failed",
        description: error.message || "Could not create account",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Account Created!",
        description: "Welcome to Exam Essentials!",
      });
      // Navigation happens in useEffect
    }
  };

  return (
    <>
      <SEOHead
        title="My Account"
        description="Login or register to access your Exam Essentials account and manage your study materials."
        noIndex={true}
        canonical="/auth"
      />

      <Navbar />
      <main className="min-h-screen pt-32 pb-16 bg-background">
        <div className="container mx-auto px-4">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="max-w-md mx-auto mb-8 text-center">
            <Button type="button" variant="outline" className="w-full h-12 rounded-xl gap-3 bg-white text-slate-900 hover:bg-slate-50 hover:text-slate-900" disabled={googleBusy} onClick={handleGoogle}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.07 5.07 0 0 1-2.2 3.33v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.11Z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77A6.58 6.58 0 0 1 12 18.61a6.6 6.6 0 0 1-6.16-4.56H2.15v2.84A11 11 0 0 0 12 23Z"/>
                <path fill="#FBBC05" d="M5.84 14.05a6.6 6.6 0 0 1 0-4.1V7.11H2.15a11 11 0 0 0 0 9.78Z"/>
                <path fill="#EA4335" d="M12 5.39c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.85 6.11l3.69 2.84A6.6 6.6 0 0 1 12 5.39Z"/>
              </svg>
              {googleBusy ? "Opening Google…" : "Continue with Google"}
            </Button>
            <p className="mt-3 text-sm text-muted-foreground">One account for Exam Essentials and MedAnat. MedAnat Pro requires a separate plan.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Login Section */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="p-8 rounded-2xl bg-card border border-border"
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-6 text-center">
                Login
              </h2>

              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="font-body">
                    Username or email address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    {...loginForm.register("email")}
                    className="bg-secondary border-border"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-destructive font-body">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="login-password" className="font-body">
                    Password <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      {...loginForm.register("password")}
                      className="pr-10 bg-secondary border-border"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-destructive font-body">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* Remember Me */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <Label htmlFor="remember" className="font-body text-sm cursor-pointer">
                    Remember me
                  </Label>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="gradient"
                  className="w-full"
                  disabled={loginForm.formState.isSubmitting}
                >
                  {loginForm.formState.isSubmitting ? "Please wait..." : "Log in"}
                </Button>

                {/* Lost Password */}
                <p className="text-center">
                  <button
                    type="button"
                    className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Lost your password?
                  </button>
                </p>
              </form>
            </motion.div>

            {/* Register Section */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-8 rounded-2xl bg-card border border-border"
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-6 text-center">
                Register
              </h2>

              <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-5">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="register-name" className="font-body">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="register-name"
                    type="text"
                    {...registerForm.register("name")}
                    className="bg-secondary border-border"
                  />
                  {registerForm.formState.errors.name && (
                    <p className="text-sm text-destructive font-body">
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="register-email" className="font-body">
                    Email address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="register-email"
                    type="email"
                    {...registerForm.register("email")}
                    className="bg-secondary border-border"
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-sm text-destructive font-body">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="register-password" className="font-body">
                    Password <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="register-password"
                      type={showRegisterPassword ? "text" : "password"}
                      {...registerForm.register("password")}
                      className="pr-10 bg-secondary border-border"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showRegisterPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="text-sm text-destructive font-body">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="gradient"
                  className="w-full"
                  disabled={registerForm.formState.isSubmitting}
                >
                  {registerForm.formState.isSubmitting ? "Please wait..." : "Register"}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Auth;
