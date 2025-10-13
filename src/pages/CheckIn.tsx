import { Clock, Timer, CheckCircle } from 'lucide-react';
import { CheckInForm } from '@/components/checkin-form';

interface CheckInProps {
  onCheckIn: () => void;
  onLogout: () => void;
}

export default function CheckIn({ onCheckIn, onLogout }: CheckInProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Left Column - Check In Form */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-green-600 text-white flex size-8 items-center justify-center rounded-md">
              <Clock className="size-5" />
            </div>
            <span className="text-lg font-semibold">Dooura TimeDesk</span>
          </a>
        </div>
        
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <CheckInForm onCheckIn={onCheckIn} onLogout={onLogout} />
          </div>
        </div>
        
        <div className="text-center text-sm text-muted-foreground">
          <p>© 2025 Dooura TimeDesk. All rights reserved.</p>
        </div>
      </div>
      
      {/* Right Column - Hero Image */}
      <div className="bg-gradient-to-br from-green-600 to-emerald-700 relative hidden lg:block">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative h-full flex flex-col justify-center items-center text-white p-12">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="p-4 bg-white/10 rounded-full backdrop-blur-sm">
                <Timer className="h-16 w-16 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-4">Start Your Workday</h2>
              <p className="text-xl text-green-100 max-w-md">
                Begin tracking your time with precision and efficiency. Our system ensures accurate time logging for optimal productivity.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-12">
              <div className="text-center">
                <div className="text-2xl font-bold">9:00 AM</div>
                <div className="text-green-200 text-sm">Start Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">8h</div>
                <div className="text-green-200 text-sm">Work Hours</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">6:00 PM</div>
                <div className="text-green-200 text-sm">End Time</div>
              </div>
            </div>
            <div className="mt-8 p-6 bg-white/10 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center space-x-3 mb-3">
                <CheckCircle className="h-6 w-6 text-green-300" />
                <span className="text-lg font-semibold">Ready to Check In</span>
              </div>
              <p className="text-green-100 text-sm">
                Your session will be automatically tracked with breaks, lunch, and work time calculations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
