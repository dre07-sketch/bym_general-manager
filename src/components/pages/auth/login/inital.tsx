import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Loader, 
  Wrench, 
  Car, 
  Users, 
  BarChart3,
  Calendar,
  ShieldCheck,
  Star,
  Sparkles,
  Zap,
  Activity
} from "lucide-react";

const SplashScreen = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, size: number, speedX: number, speedY: number}>>([]);
  const [logoScale, setLogoScale] = useState(1);

  // Initialize particles
  useEffect(() => {
    const initialParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5
    }));
    setParticles(initialParticles);
  }, []);

  // Animate particles
  useEffect(() => {
    const animateParticles = () => {
      setParticles(prev => 
        prev.map(p => ({
          ...p,
          x: p.x + p.speedX,
          y: p.y + p.speedY,
          speedX: p.x <= 0 || p.x >= window.innerWidth ? -p.speedX : p.speedX,
          speedY: p.y <= 0 || p.y >= window.innerHeight ? -p.speedY : p.speedY
        }))
      );
    };

    const particleInterval = setInterval(animateParticles, 50);
    return () => clearInterval(particleInterval);
  }, []);

  // Logo breathing effect
  useEffect(() => {
    const breatheInterval = setInterval(() => {
      setLogoScale(prev => {
        if (prev >= 1.05) return 1;
        if (prev <= 1) return 1.05;
        return prev > 1.025 ? 1 : 1.05;
      });
    }, 2000);

    return () => clearInterval(breatheInterval);
  }, []);

  useEffect(() => {
    // Simulate loading progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    // Redirect after 5 seconds
    const redirectTimer = setTimeout(() => {
      setIsLoading(false);
      setTimeout(() => {
        navigate('/login');
      }, 500);
    }, 5000);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(redirectTimer);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-navy-900 to-gray-900 transition-colors overflow-hidden relative">
      {/* Particle Effects */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-blue-400 opacity-20"
          style={{
            left: particle.x,
            top: particle.y,
            width: particle.size,
            height: particle.size,
          }}
        />
      ))}

      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-5">
        <div 
          className="absolute inset-0 bg-repeat"
          style={{ 
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M20 20h1v1h-1v-1zm-8 0h1v1h-1v-1zm8 0h1v1h-1v-1zm-8 0h1v1h-1v-1zm8 0h1v1h-1v-1z'/%3E%3C/g%3E%3C/svg%3E\")" 
          }}
        ></div>
      </div>

      {/* Radial Gradient Orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-soft-light filter blur-3xl opacity-10 animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-soft-light filter blur-3xl opacity-10 animate-pulse-slower"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center space-y-8 p-8">
        {/* Logo and Title */}
        <div className="flex flex-col items-center space-y-6 animate-fade-in">
          {/* Enhanced Logo Container */}
          <div className="relative perspective-1000">
            {/* Multi-layered glow effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-full blur-2xl opacity-40 animate-pulse"></div>
            <div className="absolute inset-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full blur-xl opacity-30 animate-ping-slow"></div>
            <div className="absolute inset-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full blur-lg opacity-20 animate-ping-slower"></div>
            
            {/* Main logo container */}
            <div className="relative bg-gray-800/90 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl border border-gray-700/50 transform transition-all duration-500 hover:scale-105 hover:shadow-2xl">
              <div className="relative">
                {/* Rotating border effect */}
                <div className="absolute inset-0 rounded-3xl border-2 border-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 animate-rotate-border"></div>
                
                {/* Inner glow */}
                <div className="absolute inset-2 rounded-2xl bg-gradient-to-r from-blue-600/30 to-indigo-600/30 blur-lg"></div>
                
                {/* Logo */}
                <div className="relative z-10 transform transition-transform duration-1000" style={{ transform: `scale(${logoScale})` }}>
                  <img 
                    src="/photo_2025-06-05_14-35-04-removebg-preview.png" 
                    alt="BYM System Logo" 
                    className="w-32 h-32 md:w-40 md:h-40"
                  />
                  
                  {/* Subtle activity indicator */}
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex items-center space-x-1">
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse animation-delay-200"></div>
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse animation-delay-400"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Title and Subtitle with Enhanced Effects */}
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 animate-gradient-x">
              BYM System
            </h1>
            <p className="text-lg md:text-xl text-gray-300 font-medium tracking-wide relative inline-block">
              Garage Management Platform
              <span className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></span>
            </p>
          </div>
        </div>

        {/* Loading Progress with Enhanced Effects */}
        <div className="w-full max-w-md space-y-4 animate-slide-up">
          {/* Progress Bar */}
          <div className="relative">
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                {/* Shimmer Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                {/* Moving highlight */}
                <div className="absolute top-0 left-0 w-20 h-full bg-white/20 animate-move-highlight"></div>
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-sm text-gray-400 flex items-center">
                <Activity className="w-4 h-4 mr-1 text-blue-400 animate-pulse" />
                Initializing...
              </span>
              <span className="text-sm font-medium text-gray-300">{progress}%</span>
            </div>
          </div>
        </div>

        {/* Feature Icons with Enhanced Animations */}
        <div className="grid grid-cols-3 gap-6 md:gap-8 mt-8">
          {[
            { icon: Wrench, color: 'from-blue-600 to-blue-700', label: 'Repairs' },
            { icon: Car, color: 'from-green-500 to-green-600', label: 'Vehicles' },
            { icon: Users, color: 'from-purple-600 to-purple-700', label: 'Staff' },
            { icon: BarChart3, color: 'from-yellow-500 to-yellow-600', label: 'Analytics' },
            { icon: Calendar, color: 'from-red-500 to-red-600', label: 'Schedule' },
            { icon: ShieldCheck, color: 'from-indigo-600 to-indigo-700', label: 'Security' },
          ].map((item, index) => (
            <div 
              key={index} 
              className="flex flex-col items-center space-y-2 animate-float"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div className={`p-4 rounded-2xl bg-gradient-to-r ${item.color} text-white shadow-xl transform hover:scale-110 transition-all duration-300 hover:shadow-2xl relative overflow-hidden group`}>
                <item.icon className="w-7 h-7 relative z-10" />
                {/* Enhanced hover effect */}
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                {/* Ripple effect */}
                <div className="absolute inset-0 rounded-2xl border-2 border-white opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                {/* Activity indicator */}
                <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <span className="text-xs text-gray-400 font-medium tracking-wide">{item.label}</span>
            </div>
          ))}
        </div>

                {/* Tagline with Enhanced Effects */}
        <div className="text-center animate-fade-in mb-16" style={{ animationDelay: '0.8s' }}>
          <div className="relative inline-block">
           
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse"></div>
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="absolute bottom-4 text-center animate-fade-in w-full px-4" style={{ animationDelay: '1s' }}>
          <div className="space-y-6 max-w-md mx-auto">
            <p className="text-xs text-gray-500 font-light">
              © 2025 BYM System. All rights reserved.
            </p>
            <div className="relative inline-block">
               <p className="text-gray-400 text-sm md:text-base font-light tracking-wider uppercase">
              Powered by Tech5 Ethiopia it solutions PLC
            </p>
             
              <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out 0.3s forwards;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        @keyframes move-highlight {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(500%); }
        }
        .animate-move-highlight {
          animation: move-highlight 2s linear infinite;
        }
        @keyframes rotate-border {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-rotate-border {
          animation: rotate-border 8s linear infinite;
        }
        @keyframes ping-slow {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.5; }
        }
        .animate-ping-slow {
          animation: ping-slow 4s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        @keyframes ping-slower {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.3; }
        }
        .animate-ping-slower {
          animation: ping-slower 6s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
        .shadow-inner {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;