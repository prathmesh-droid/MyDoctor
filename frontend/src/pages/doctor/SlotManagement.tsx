import { useState, useEffect } from 'react';
import { slotService } from '../../services';
import type { Slot } from '../../types';
import { Plus, Trash2, Calendar, Clock, AlertCircle, Check, X } from 'lucide-react';
import { format, addDays } from 'date-fns';

export default function SlotManagement() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newSlot, setNewSlot] = useState({ startTime: '09:00', endTime: '09:30' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadSlots();
  }, [selectedDate]);

  const loadSlots = async () => {
    setIsLoading(true);
    try {
      const data = await slotService.getMySlots(selectedDate);
      setSlots(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    setError('');
    setSuccess('');
    try {
      await slotService.create({
        date: selectedDate,
        startTime: newSlot.startTime + ':00',
        endTime: newSlot.endTime + ':00',
      });
      setSuccess('Slot created!');
      setShowForm(false);
      loadSlots();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create slot');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await slotService.delete(id);
      loadSlots();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete slot');
    }
  };

  const generateBulkSlots = async () => {
    setError('');
    const slots = [];
    const times = [
      ['09:00', '09:30'], ['09:30', '10:00'], ['10:00', '10:30'], ['10:30', '11:00'],
      ['11:00', '11:30'], ['11:30', '12:00'], ['14:00', '14:30'], ['14:30', '15:00'],
      ['15:00', '15:30'], ['15:30', '16:00'],
    ];

    for (const [start, end] of times) {
      slots.push({ date: selectedDate, startTime: start + ':00', endTime: end + ':00' });
    }

    try {
      await slotService.createBatch(slots);
      setSuccess('10 slots created for the day!');
      loadSlots();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create slots');
    }
  };

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i);
    return format(d, 'yyyy-MM-dd');
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Slot Management</h1>
            <p className="text-gray-500 mt-1">Create and manage your appointment slots</p>
          </div>
          <div className="flex gap-3">
            <button onClick={generateBulkSlots} className="btn-secondary text-sm">
              <Calendar className="w-4 h-4" />
              Auto-Generate Slots
            </button>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
              <Plus className="w-4 h-4" />
              Add Slot
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 p-4 rounded-xl mb-4 text-sm animate-scale-in">
            <AlertCircle className="w-4 h-4" /> {error}
            <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 p-4 rounded-xl mb-4 text-sm animate-scale-in">
            <Check className="w-4 h-4" /> {success}
            <button onClick={() => setSuccess('')} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Date Picker */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {dates.map((date) => {
            const d = new Date(date + 'T00:00:00');
            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`flex-shrink-0 w-20 py-3 rounded-xl text-center transition-all ${
                  selectedDate === date
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300'
                }`}
              >
                <p className="text-xs font-medium opacity-80">{format(d, 'EEE')}</p>
                <p className="text-lg font-bold">{format(d, 'd')}</p>
                <p className="text-xs opacity-80">{format(d, 'MMM')}</p>
              </button>
            );
          })}
        </div>

        {/* Create Slot Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-scale-in">
            <h3 className="font-bold text-gray-800 mb-4">Create New Slot</h3>
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Start Time</label>
                <input
                  type="time"
                  value={newSlot.startTime}
                  onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                  className="p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">End Time</label>
                <input
                  type="time"
                  value={newSlot.endTime}
                  onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                  className="p-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button onClick={handleCreate} className="btn-primary text-sm">
                Create Slot
              </button>
            </div>
          </div>
        )}

        {/* Slots List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">
            Slots for {format(new Date(selectedDate + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
          </h3>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
            </div>
          ) : slots.length === 0 ? (
            <div className="text-center py-10">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No slots for this date</p>
              <button onClick={generateBulkSlots} className="btn-primary mt-4 text-sm">
                Generate Slots for This Day
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`flex items-center justify-between p-4 rounded-xl border ${
                    slot.isBooked
                      ? 'bg-red-50 border-red-100'
                      : 'bg-green-50 border-green-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Clock className={`w-5 h-5 ${slot.isBooked ? 'text-red-500' : 'text-green-500'}`} />
                    <div>
                      <p className="font-medium text-gray-800">
                        {slot.startTime?.slice(0, 5)} — {slot.endTime?.slice(0, 5)}
                      </p>
                      <p className={`text-xs font-medium ${slot.isBooked ? 'text-red-600' : 'text-green-600'}`}>
                        {slot.isBooked ? 'Booked' : 'Available'}
                      </p>
                    </div>
                  </div>
                  {!slot.isBooked && (
                    <button
                      onClick={() => handleDelete(slot.id)}
                      className="p-2 rounded-lg hover:bg-red-100 text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
