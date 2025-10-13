import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AttendanceFilterContextType {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedDate: Date | undefined;
  setSelectedDate: (date: Date | undefined) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
}

const AttendanceFilterContext = createContext<AttendanceFilterContextType | undefined>(undefined);

export function AttendanceFilterProvider({ children }: { children: ReactNode }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [statusFilter, setStatusFilter] = useState<string>('all');

  return (
    <AttendanceFilterContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        selectedDate,
        setSelectedDate,
        statusFilter,
        setStatusFilter,
      }}
    >
      {children}
    </AttendanceFilterContext.Provider>
  );
}

export function useAttendanceFilters() {
  const context = useContext(AttendanceFilterContext);
  if (context === undefined) {
    throw new Error('useAttendanceFilters must be used within an AttendanceFilterProvider');
  }
  return context;
}
