import { useState, useEffect, useRef } from 'react';
import { LogIn, Mail, Lock, Eye, EyeOff, Wrench, Car, Users, Calendar, Zap, Shield, BarChart3, Sparkles, ArrowRight, Star, Settings, Fuel, Gauge, AlertCircle, X, CheckCircle } from 'lucide-react';
import AnimatedBackground from './AnimatedBackground';
import { useNavigate } from 'react-router-dom';

interface LoginResponse {
  error?: string;
  success: boolean;
  message: string;
  user: {
    id: number;
    full_name: string;
    email: string;
    role: string;
    phone: string;
    created_at: string;
  };
  token: string;
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errors
    setEmailError(null);
    setPasswordError(null);
    setError(null);
    
    // Validate
    if (!email) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email');
      return;
    }
    if (!password) {
      setPasswordError('Password is required');
      return;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);

    try {
      const response = await fetch('https://ipamanager.bymsystem.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.success) {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        localStorage.setItem('isLoggedIn', 'true');
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // Validate email
  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Dismiss error
  const dismissError = () => {
    setError(null);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setGlowPosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      });
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Enhanced canvas effect for dynamic particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: any[] = [];
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    let animationFrameId: number;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.opacity;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-gray-950">
      {/* Enhanced animated background with dynamic particles */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      
      {/* Dynamic glow effect that follows mouse */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, rgba(59, 130, 246, 0.3) 0%, transparent 50%)`
        }}
      />

      {/* Enhanced overlay with industrial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900/60 to-gray-950/80 animate-pulse-slow" />

      {/* Industrial floating elements */}
      <div 
        className="absolute top-20 left-10 w-20 h-20 rounded-full bg-blue-700/20 blur-xl animate-float"
        style={{
          transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`
        }}
      />
      <div 
        className="absolute bottom-40 right-20 w-32 h-32 rounded-full bg-indigo-800/20 blur-2xl animate-float-delay"
        style={{
          transform: `translate(${mousePosition.x * -0.01}px, ${mousePosition.y * -0.01}px)`
        }}
      />
      <div 
        className="absolute top-1/3 right-1/4 w-16 h-16 rounded-full bg-cyan-700/20 blur-lg animate-float-slower"
        style={{
          transform: `translate(${mousePosition.x * 0.03}px, ${mousePosition.y * 0.03}px)`
        }}
      />

      {/* Industrial geometric shapes */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-700/10 clip-triangle animate-move-slow" />
      <div className="absolute bottom-1/3 right-1/4 w-24 h-24 bg-indigo-800/10 clip-hexagon animate-move-medium" />
      <div className="absolute top-1/3 right-1/3 w-20 h-20 bg-cyan-900/10 clip-circle animate-move-fast" />

      {/* Animated grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Garage feature section */}
          <div className="hidden lg:flex flex-col justify-center space-y-6 text-white px-8">
            <div className="space-y-6">
              {/* Logo section with company logo */}
              <div className="flex items-center gap-4 group">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border-2 border-white/30 shadow-2xl flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform duration-300 animate-pulse-slow">
  <img
    src="/photo_2_2025-06-05_14-37-50.jpg"
    alt="BYM System Logo"
    className="w-full h-full object-cover"
  />
</div>

                <div>
                  <h2 className="text-xl font-bold tracking-wide">BYM System</h2>
                  <p className="text-xs text-blue-200">Garage Management Platform</p>
                </div>
              </div>

              {/* Main heading with enhanced text effects */}
              <div className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight leading-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent animate-fade-in">
                  Welcome to Your<br />
                  <span className="relative inline-block">
                    Garage Management Hub
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-400 to-cyan-300 rounded-full animate-pulse"></span>
                  </span>
                </h1>
                <p className="text-base text-white/90 leading-relaxed max-w-md animate-fade-in-delay">
                  Streamline repairs, track vehicles, manage staff, and grow your garage efficiently with our all-in-one management system.
                </p>
              </div>
            </div>

            {/* Enhanced garage feature cards with white text */}
            <div className="space-y-4 pt-2">
              {[
                { icon: Wrench, title: "Repair Management", description: "Track and manage all repair jobs efficiently, from diagnostics to completion.", badge: "NEW" },
                { icon: Car, title: "Vehicle Tracking", description: "Maintain detailed service history for every vehicle in your garage." },
                { icon: Users, title: "Staff Coordination", description: "Assign tasks, track performance, and ensure smooth teamwork among mechanics and staff." },
                { icon: Calendar, title: "Appointments & Scheduling", description: "Manage bookings and service appointments for customers with ease." }
              ].map((feature, index) => (
                <div 
                  key={index}
                  className={`group relative transition-all duration-300 ${activeCard === index ? 'scale-105' : ''}`}
                  onMouseEnter={() => setActiveCard(index)}
                  onMouseLeave={() => setActiveCard(null)}
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/30 to-cyan-400/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative p-4 rounded-2xl bg-gradient-to-br from-slate-800/70 to-slate-900/50 backdrop-blur-xl border border-white/10 hover:border-white/30 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl overflow-hidden">
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                    
                    <div className="flex items-start gap-4 relative z-10">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/40 to-cyan-400/30 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <feature.icon className="w-6 h-6 text-blue-300" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <h3 className="font-bold text-base text-white flex items-center gap-2">
                          {feature.title}
                          {feature.badge && (
                            <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center gap-1 animate-pulse">
                              <Sparkles className="w-3 h-3" />
                              {feature.badge}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Enhanced footer with white text */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <p className="text-xs text-white/60">
                © 2025 BYM System. All rights reserved.
              </p>
              
            </div>
          </div>

          {/* Right side - Industrial login form */}
          <div className="relative">
            {/* Background glow with enhanced effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-700/40 to-indigo-800/40 blur-3xl opacity-60 rounded-3xl animate-wave" />

            {/* Form container with enhanced design */}
            <div className="relative bg-white/10 backdrop-blur-3xl rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 transform transition-all duration-300 overflow-hidden hover:scale-[1.02]">
              {/* Enhanced wave animation effect */}
              <div className="absolute inset-0 overflow-hidden rounded-3xl">
                <div className="absolute -bottom-1/4 -left-1/4 w-[200%] h-[200%] bg-gradient-to-r from-blue-500/10 to-cyan-400/10 rotate-45 animate-wave-move" />
              </div>
              
              {/* Enhanced decorative elements */}
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-blue-500/20 blur-md animate-pulse" />
              <div className="absolute bottom-6 left-6 w-6 h-6 rounded-full bg-cyan-500/20 blur-md animate-pulse-delay" />

              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-400/50 rounded-tl-3xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400/50 rounded-tr-3xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-400/50 rounded-bl-3xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-400/50 rounded-br-3xl" />

              <div className="relative space-y-6">
                {/* Enhanced Error Message */}
                {error && (
                  <div className="bg-gradient-to-r from-red-500/10 to-rose-500/10 backdrop-blur-sm border border-red-500/30 rounded-xl p-4 mb-6 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-red-400">
                        <AlertCircle className="w-5 h-5 animate-pulse" />
                        <span className="font-medium">{error}</span>
                      </div>
                      <button 
                        onClick={dismissError}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Enhanced Header */}
                <div className="text-center space-y-3">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-900 to-blue-950 mb-3 shadow-lg transition-transform duration-300 hover:rotate-6">
                    <LogIn className="w-7 h-7 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-white tracking-tight">
                    Sign In
                  </h2>
                  <p className="text-white/80">
                    Enter your credentials to continue
                  </p>
                </div>

                {/* Enhanced Form with floating labels and validation */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <div className="relative group">
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => {
                          if (email && !validateEmail(email)) {
                            setEmailError('Please enter a valid email');
                          } else {
                            setEmailError(null);
                          }
                        }}
                        className={`block w-full px-4 py-3 bg-white/80 border-2 rounded-xl text-slate-900 placeholder-transparent focus:outline-none focus:ring-2 transition-all duration-200 shadow-sm hover:border-white/30 peer ${
                          emailError 
                            ? 'border-red-500 focus:ring-red-500' 
                            : 'border-white/20 focus:ring-blue-500 focus:border-blue-500'
                        }`}
                        placeholder="you@example.com"
                        required
                      />
                      <label 
                        htmlFor="email" 
                        className="absolute left-4 top-3 text-sm text-white/70 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-400 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base"
                      >
                        Email Address
                      </label>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        {email && !emailError && <CheckCircle className="h-5 w-5 text-green-500 animate-pulse" />}
                        {emailError && <AlertCircle className="h-5 w-5 text-red-500 animate-pulse" />}
                        {!email && <Mail className="h-5 w-5 text-white/70" />}
                      </div>
                    </div>
                    {emailError && <p className="text-sm text-red-400 animate-fade-in">{emailError}</p>}
                  </div>

                  <div className="space-y-2">
                    <div className="relative group">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => {
                          if (password && password.length < 6) {
                            setPasswordError('Password must be at least 6 characters');
                          } else {
                            setPasswordError(null);
                          }
                        }}
                        className={`block w-full px-4 py-3 bg-white/80 border-2 rounded-xl text-slate-900 placeholder-transparent focus:outline-none focus:ring-2 transition-all duration-200 shadow-sm hover:border-white/30 peer pr-12 ${
                          passwordError 
                            ? 'border-red-500 focus:ring-red-500' 
                            : 'border-white/20 focus:ring-blue-500 focus:border-blue-500'
                        }`}
                        placeholder="••••••••"
                        required
                      />
                      <label 
                        htmlFor="password" 
                        className="absolute left-4 top-3 text-sm text-white/70 transition-all duration-200 peer-focus:-top-2 peer-focus:left-3 peer-focus:text-xs peer-focus:text-blue-400 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center group"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-white/70 hover:text-white transition-colors" />
                        ) : (
                          <Eye className="h-5 w-5 text-white/70 hover:text-white transition-colors" />
                        )}
                      </button>
                    </div>
                    {passwordError && <p className="text-sm text-red-400 animate-fade-in">{passwordError}</p>}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center group">
                      <input
                        id="remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-5 w-5 text-blue-500 focus:ring-blue-500 border-white/30 rounded cursor-pointer transition-all"
                      />
                      <label htmlFor="remember-me" className="ml-3 block text-sm font-medium text-white cursor-pointer group-hover:text-white/90 transition-colors">
                        Remember me
                      </label>
                    </div>

                    <button
                      type="button"
                      className="text-sm font-semibold text-blue-300 hover:text-blue-200 transition-colors hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* Enhanced Dark Navy Sign-in Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 py-3 px-6 bg-gradient-to-r from-gray-900 to-blue-950 hover:from-gray-800 hover:to-blue-900 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transform transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-blue-900 to-indigo-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="relative z-10 flex items-center gap-3">
                      {isLoading ? (
                        <>
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                            <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin-reverse absolute" />
                          </div>
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="w-5 h-5" />
                          <span>Sign In</span>
                          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </>
                      )}
                    </span>
                  </button>
                </form>

                {/* Powered By Section */}
                <div className="pt-6 border-t border-white/20">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <p className="text-sm text-white/80">Powered By Tech5 Ethiopia IT Solution PLC</p>
                    <div className="flex items-center gap-3">
                      <img
  src="/t፭ch-logos_transparent (3).png"
  alt="BYM System Logo"
  className="w-24 h-24 object-cover"
/>


                      
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced animations and styles */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes float-delay {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes float-slower {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes moveSlow {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(20px, -20px) rotate(180deg); }
        }
        @keyframes moveMedium {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-30px, 20px) rotate(-180deg); }
        }
        @keyframes moveFast {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(40px, 30px) rotate(360deg); }
        }
        @keyframes wave {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes wave-move {
          0% { transform: rotate(45deg) translateY(0); }
          100% { transform: rotate(45deg) translateY(-50%); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delay { animation: float-delay 8s ease-in-out infinite; animation-delay: 1s; }
        .animate-float-slower { animation: float-slower 10s ease-in-out infinite; animation-delay: 2s; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-fade-in { animation: fade-in 0.8s ease-out; }
        .animate-fade-in-delay { animation: fade-in 0.8s ease-out 0.2s both; }
        .animate-move-slow { animation: moveSlow 15s ease-in-out infinite; }
        .animate-move-medium { animation: moveMedium 12s ease-in-out infinite; }
        .animate-move-fast { animation: moveFast 10s ease-in-out infinite; }
        .animate-wave { animation: wave 4s ease-in-out infinite; }
        .animate-wave-move { animation: wave-move 8s linear infinite; }
        .clip-triangle { clip-path: polygon(50% 0%, 0% 100%, 100% 100%); }
        .clip-hexagon { clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); }
        .clip-circle { clip-path: circle(50% at 50% 50%); }
        .bg-grid-pattern {
          background-image: linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        .animate-spin-reverse {
          animation: spin 1s linear infinite reverse;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Login;