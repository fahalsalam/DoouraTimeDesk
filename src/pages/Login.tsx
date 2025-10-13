import { Clock } from 'lucide-react';
import { LoginForm } from '@/components/login-form';

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Left Column - Login Form */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-blue-600 text-white flex size-8 items-center justify-center rounded-md">
              <Clock className="size-5" />
            </div>
            <span className="text-lg font-semibold">Dooura TimeDesk</span>
          </a>
        </div>
        
             <div className="flex flex-1 items-center justify-center">
               <div className="w-full max-w-sm space-y-4">
                 <LoginForm onLoginSuccess={onLoginSuccess} />
                 {/* <div className="text-center">
                   <SonnerDemo />
                 </div> */}
               </div>
             </div>
        
            <div className="text-center text-sm text-muted-foreground">
              <p>© 2025 Dooura TimeDesk. All rights reserved.</p>
            </div>
      </div>
      
      {/* Right Column - Hero Image */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 relative hidden lg:block">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative h-full flex flex-col justify-center items-center text-white p-12">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="p-4 bg-white/10 rounded-full backdrop-blur-sm">
                <Clock className="h-16 w-16 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-4">Professional Time Tracking</h2>
              <p className="text-xl text-blue-100 max-w-md">
                Streamline your workforce management with our comprehensive time tracking solution designed for modern enterprises.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-12">
              <div className="text-center">
                <div className="text-2xl font-bold">500+</div>
                <div className="text-blue-200 text-sm">Companies</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-blue-200 text-sm">Employees</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">99.9%</div>
                <div className="text-blue-200 text-sm">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}