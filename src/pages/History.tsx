import React from 'react';
import { History as HistoryIcon } from 'lucide-react';
import { TimeHistoryTable } from '@/components/TimeHistoryTable';

interface HistoryProps {
  onLogout: () => void;
}

export default function History({ onLogout }: HistoryProps) {

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-6 py-8">
        {/* Header with Branding */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white flex size-10 items-center justify-center rounded-lg">
              <HistoryIcon className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Time History</h1>
              <p className="text-sm text-gray-600">Track and analyze your work patterns</p>
            </div>
          </div>
        </div>

        {/* Time History Table */}
        <TimeHistoryTable />
      </div>
    </div>
  );
}