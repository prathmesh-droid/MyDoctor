import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services';
import type { DashboardAnalytics, Doctor } from '../../types';
import {
  Users, Stethoscope, Calendar, Activity,
  TrendingUp, Plus, ArrowRight, BarChart3
} from 'lucide-react';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [analyticsData, doctorsData] = await Promise.all([
        adminService.getAnalytics(),
        adminService.getDoctors(0, 5),
      ]);
      setAnalytics(analyticsData);
      setDoctors(doctorsData.content);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Doctors', value: analytics?.totalDoctors || 0, icon: Stethoscope, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Patients', value: analytics?.totalPatients || 0, icon: Users, color: 'from-teal-500 to-teal-600', bg: 'bg-teal-50' },
    { label: 'Total Appointments', value: analytics?.totalAppointments || 0, icon: Calendar, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50' },
    { label: "Today's Appointments", value: analytics?.todayAppointments || 0, icon: Activity, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Platform overview and management</p>
          </div>
          <Link to="/admin/doctors" className="btn-primary">
            <Plus className="w-5 h-5" />
            Add Doctor
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 card-hover">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-md`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Appointment Status */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Appointment Status
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm text-gray-600">Booked</span>
                </div>
                <span className="font-bold text-gray-800">{analytics?.bookedAppointments || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm text-gray-600">Completed</span>
                </div>
                <span className="font-bold text-gray-800">{analytics?.completedAppointments || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-sm text-gray-600">Cancelled</span>
                </div>
                <span className="font-bold text-gray-800">{analytics?.cancelledAppointments || 0}</span>
              </div>
            </div>

            {/* Visual bar */}
            <div className="mt-6">
              <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden flex">
                {analytics && analytics.totalAppointments > 0 && (
                  <>
                    <div className="h-full bg-blue-500" style={{ width: `${(analytics.bookedAppointments / analytics.totalAppointments) * 100}%` }} />
                    <div className="h-full bg-green-500" style={{ width: `${(analytics.completedAppointments / analytics.totalAppointments) * 100}%` }} />
                    <div className="h-full bg-red-500" style={{ width: `${(analytics.cancelledAppointments / analytics.totalAppointments) * 100}%` }} />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Recent Doctors */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">Recent Doctors</h3>
              <Link to="/admin/doctors" className="text-sm text-blue-600 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-3">
              {doctors.map((doctor) => (
                <div key={doctor.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-blue-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold">
                      {doctor.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{doctor.name}</p>
                      <p className="text-sm text-gray-500">{doctor.specialization}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-800">{doctor.hospital?.name || '—'}</p>
                    <p className="text-xs text-gray-400">{doctor.hospital?.city || ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
