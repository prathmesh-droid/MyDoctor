import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentService, doctorService } from '../../services';
import type { Appointment, Doctor } from '../../types';
import {
  Calendar, Users, Clock, CheckCircle, Plus,
  ChevronRight, Activity
} from 'lucide-react';
import { format } from 'date-fns';

export default function DoctorDashboard() {
  const [profile, setProfile] = useState<Doctor | null>(null);
  const [todayApps, setTodayApps] = useState<Appointment[]>([]);
  const [totalPatients, setTotalPatients] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prof, today, patients] = await Promise.all([
        doctorService.getMyProfile(),
        appointmentService.getTodayAppointments(),
        appointmentService.getTotalPatients(),
      ]);
      setProfile(prof);
      setTodayApps(today || []);
      setTotalPatients(patients || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await appointmentService.complete(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
          </div>
        </div>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    BOOKED: 'bg-blue-100 text-blue-700',
    COMPLETED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-red-100 text-red-700',
    RESCHEDULED: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome, {profile?.name}</h1>
              <p className="text-blue-100">{profile?.specialization} • {profile?.hospital?.name || 'No hospital assigned'}</p>
              <p className="text-blue-200 text-sm mt-1">
                {format(new Date(), 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
            <div className="hidden md:block">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-3xl font-bold">
                {profile?.name?.charAt(0)}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">{todayApps.length}</p>
                <p className="text-sm text-gray-500">Today's Appointments</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">{totalPatients}</p>
                <p className="text-sm text-gray-500">Total Patients</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <Activity className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">⭐ {profile?.rating}</p>
                <p className="text-sm text-gray-500">Rating ({profile?.totalRatings} reviews)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions + Today's Appointments */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/doctor/slots" className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group">
                <Plus className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Manage Slots</span>
                <ChevronRight className="w-4 h-4 text-blue-400 ml-auto group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/doctor/appointments" className="flex items-center gap-3 p-4 bg-teal-50 rounded-xl hover:bg-teal-100 transition-colors group">
                <Calendar className="w-5 h-5 text-teal-600" />
                <span className="text-sm font-medium text-teal-700">View All Appointments</span>
                <ChevronRight className="w-4 h-4 text-teal-400 ml-auto group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">Today's Appointments</h3>
            {todayApps.length === 0 ? (
              <div className="text-center py-10">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No appointments today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayApps.map((appt) => (
                  <div key={appt.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-teal-400 flex items-center justify-center text-white font-bold text-sm">
                        {appt.patientName?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{appt.patientName}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {appt.startTime?.slice(0, 5)} - {appt.endTime?.slice(0, 5)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${statusColor[appt.status]}`}>
                        {appt.status}
                      </span>
                      {(appt.status === 'BOOKED' || appt.status === 'RESCHEDULED') && (
                        <button
                          onClick={() => handleComplete(appt.id)}
                          className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                          title="Mark as complete"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
