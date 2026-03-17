import { useState, useEffect } from 'react';
import { adminService } from '../../services';
import type { Doctor, Hospital } from '../../types';
import { Plus, Edit2, Trash2, X, Stethoscope, AlertCircle } from 'lucide-react';

export default function DoctorManagement() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', experience: '', hospitalId: '', bio: '', consultationFee: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [doctorsData, hospitalsData] = await Promise.all([
        adminService.getDoctors(0, 50),
        adminService.getHospitals(),
      ]);
      setDoctors(doctorsData.content);
      setHospitals(hospitalsData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (doctor?: Doctor) => {
    if (doctor) {
      setEditingDoctor(doctor);
      setForm({
        name: doctor.name, email: doctor.email, password: '',
        phone: doctor.phone || '', specialization: doctor.specialization,
        experience: String(doctor.experience || ''),
        hospitalId: String(doctor.hospital?.id || ''),
        bio: doctor.bio || '',
        consultationFee: String(doctor.consultationFee || ''),
      });
    } else {
      setEditingDoctor(null);
      setForm({ name: '', email: '', password: '', phone: '', specialization: '', experience: '', hospitalId: '', bio: '', consultationFee: '' });
    }
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingDoctor) {
        await adminService.updateDoctor(editingDoctor.id, {
          name: form.name,
          phone: form.phone || undefined,
          specialization: form.specialization,
          experience: form.experience ? parseInt(form.experience) : undefined,
          hospitalId: form.hospitalId ? parseInt(form.hospitalId) : undefined,
          bio: form.bio || undefined,
          consultationFee: form.consultationFee ? parseFloat(form.consultationFee) : undefined,
        });
      } else {
        await adminService.createDoctor({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone || undefined,
          specialization: form.specialization,
          experience: form.experience ? parseInt(form.experience) : undefined,
          hospitalId: form.hospitalId ? parseInt(form.hospitalId) : undefined,
          bio: form.bio || undefined,
          consultationFee: form.consultationFee ? parseFloat(form.consultationFee) : undefined,
        });
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to remove this doctor?')) return;
    try {
      await adminService.deleteDoctor(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Doctor Management</h1>
            <p className="text-gray-500 mt-1">Manage your platform doctors</p>
          </div>
          <button onClick={() => openModal()} className="btn-primary">
            <Plus className="w-5 h-5" />
            Add Doctor
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
          </div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-20">
            <Stethoscope className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No doctors yet</h3>
            <p className="text-gray-500 mb-4">Add your first doctor to get started</p>
            <button onClick={() => openModal()} className="btn-primary">Add Doctor</button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Doctor</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Specialization</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Hospital</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Experience</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Rating</th>
                    <th className="text-right px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                            {doctor.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{doctor.name}</p>
                            <p className="text-xs text-gray-400">{doctor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                          {doctor.specialization}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{doctor.hospital?.name || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{doctor.experience} yrs</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">⭐ {doctor.rating}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openModal(doctor)}
                            className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(doctor.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">
                {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-xl text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    required disabled={!!editingDoctor}
                    className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                  />
                </div>
              </div>

              {!editingDoctor && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                  <input
                    type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
                  <input
                    type="text" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })}
                    required className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
                  <input
                    type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })}
                    className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fee (₹)</label>
                  <input
                    type="number" value={form.consultationFee} onChange={e => setForm({ ...form, consultationFee: e.target.value })}
                    className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hospital</label>
                <select
                  value={form.hospitalId} onChange={e => setForm({ ...form, hospitalId: e.target.value })}
                  className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Hospital</option>
                  {hospitals.map(h => <option key={h.id} value={h.id}>{h.name} — {h.city}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea
                  value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                  rows={3} className="w-full p-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary justify-center !py-2.5 text-sm">
                  {editingDoctor ? 'Update Doctor' : 'Create Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
