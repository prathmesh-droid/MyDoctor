import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentService } from '../../services';
import type { Appointment } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import {
  Calendar, Search, Clock, MapPin,
  Activity, XCircle, CheckCircle, RefreshCw
} from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');

  useEffect(() => {
    loadAppointments();
  }, [filter]);

  const loadAppointments = async () => {
    setIsLoading(true);
    try {
      const data = await appointmentService.getMyAppointments({
        status: filter || undefined,
        size: 20,
      });
      setAppointments(data.content);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await appointmentService.cancel(id, 'Patient cancelled');
      loadAppointments();
    } catch (e) {
      console.error(e);
    }
  };

  const statusConfig: Record<string, { color: string; icon: typeof Calendar; label: string }> = {
    BOOKED: { color: 'bg-blue-100 text-blue-700', icon: Calendar, label: 'Booked' },
    COMPLETED: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Completed' },
    CANCELLED: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Cancelled' },
    RESCHEDULED: { color: 'bg-amber-100 text-amber-700', icon: RefreshCw, label: 'Rescheduled' },
  };

  const upcoming = appointments.filter(a => a.status === 'BOOKED' || a.status === 'RESCHEDULED');
  const past = appointments.filter(a => a.status === 'COMPLETED' || a.status === 'CANCELLED');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-blue-600 rounded-2xl p-8 mb-8 text-white">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Hello, {user?.name} 👋</h1>
          <p className="text-blue-100">Manage your health appointments from one place</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link
            to="/doctors"
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <Search className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Find Doctor</p>
                <p className="text-sm text-gray-500">Search & book</p>
              </div>
            </div>
          </Link>
          <Link
            to="/patient/appointments"
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center group-hover:bg-teal-200 transition-colors">
                <Calendar className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Appointments</p>
                <p className="text-sm text-gray-500">{upcoming.length} upcoming</p>
              </div>
            </div>
          </Link>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">Total Visits</p>
                <p className="text-sm text-gray-500">{past.filter(a => a.status === 'COMPLETED').length} completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { value: '', label: 'All' },
            { value: 'BOOKED', label: 'Upcoming' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                filter === tab.value
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Appointments */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No appointments found</h3>
            <p className="text-gray-500 mb-4">Book your first appointment with a doctor</p>
            <Link to="/doctors" className="btn-primary">
              <Search className="w-4 h-4" />
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt) => {
              const config = statusConfig[appt.status];
              return (
                <div key={appt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {appt.doctorName?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{appt.doctorName}</h3>
                        <p className="text-sm text-blue-600">{appt.specialization}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(appt.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {appt.startTime?.slice(0, 5)} - {appt.endTime?.slice(0, 5)}
                          </span>
                          {appt.hospitalName && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              {appt.hospitalName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1.5 text-xs font-semibold rounded-full ${config.color}`}>
                        {config.label}
                      </span>
                      {(appt.status === 'BOOKED' || appt.status === 'RESCHEDULED') && (
                        <button
                          onClick={() => handleCancel(appt.id)}
                          className="px-4 py-1.5 text-xs font-medium border border-red-200 text-red-600 rounded-full hover:bg-red-50 transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
