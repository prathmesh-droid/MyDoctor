import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorService, appointmentService } from '../services';
import { useAuth } from '../hooks/useAuth';
import type { Doctor, Slot, Review } from '../types';
import {
  Star, Clock, MapPin, Phone, Mail, Calendar,
  ChevronLeft, Check, AlertCircle, Stethoscope
} from 'lucide-react';
import { format, addDays } from 'date-fns';

export default function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'slots' | 'reviews'>('slots');

  useEffect(() => {
    loadDoctor();
  }, [id]);

  useEffect(() => {
    if (doctor) loadSlots();
  }, [doctor, selectedDate]);

  const loadDoctor = async () => {
    setIsLoading(true);
    try {
      const [doc, revs] = await Promise.all([
        doctorService.getById(Number(id)),
        doctorService.getReviews(Number(id)),
      ]);
      setDoctor(doc);
      setReviews(revs.content);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSlots = async () => {
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const data = await doctorService.getSlots(Number(id), dateStr);
      setSlots(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBook = async () => {
    if (!selectedSlot || !isAuthenticated) return;

    setIsBooking(true);
    setError('');
    try {
      await appointmentService.book({
        doctorId: Number(id),
        slotId: selectedSlot.id,
        notes: bookingNotes || undefined,
      });
      setBookingSuccess(true);
      setSelectedSlot(null);
      loadSlots();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setIsBooking(false);
    }
  };

  const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Doctor not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-blue-200 hover:text-white mb-4 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>

          <div className="flex items-start gap-6">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 border border-white/20">
              {doctor.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="text-white">
              <h1 className="text-2xl md:text-3xl font-bold">{doctor.name}</h1>
              <p className="text-blue-200 font-medium mt-1">{doctor.specialization}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span className="font-semibold">{doctor.rating}</span>
                  <span className="text-blue-200">({doctor.totalRatings} reviews)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {doctor.experience} years exp.
                </div>
                {doctor.hospital && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {doctor.hospital.name}, {doctor.hospital.city}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-3">About</h2>
              <p className="text-gray-600 leading-relaxed">{doctor.bio || 'No biography available.'}</p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                <div className="p-4 bg-blue-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-blue-600">{doctor.experience}+</p>
                  <p className="text-xs text-gray-500 mt-1">Years Experience</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-amber-600">{doctor.rating}</p>
                  <p className="text-xs text-gray-500 mt-1">Rating</p>
                </div>
                <div className="p-4 bg-green-50 rounded-xl text-center">
                  <p className="text-2xl font-bold text-green-600">₹{doctor.consultationFee}</p>
                  <p className="text-xs text-gray-500 mt-1">Consultation Fee</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => setActiveTab('slots')}
                  className={`flex-1 py-4 text-sm font-semibold transition-all ${
                    activeTab === 'slots'
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Book Appointment
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 py-4 text-sm font-semibold transition-all ${
                    activeTab === 'reviews'
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Star className="w-4 h-4 inline mr-2" />
                  Reviews ({doctor.totalRatings})
                </button>
              </div>

              <div className="p-6">
                {activeTab === 'slots' ? (
                  <div>
                    {/* Date Selector */}
                    <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
                      {dates.map((date, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setSelectedDate(date);
                            setSelectedSlot(null);
                          }}
                          className={`flex-shrink-0 w-20 py-3 rounded-xl text-center transition-all ${
                            format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'bg-gray-50 border border-gray-200 text-gray-700 hover:border-blue-300'
                          }`}
                        >
                          <p className="text-xs font-medium opacity-80">{format(date, 'EEE')}</p>
                          <p className="text-lg font-bold">{format(date, 'd')}</p>
                          <p className="text-xs opacity-80">{format(date, 'MMM')}</p>
                        </button>
                      ))}
                    </div>

                    {/* Slots Grid */}
                    {slots.length === 0 ? (
                      <div className="text-center py-10">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No available slots on this date</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                        {slots.map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                              selectedSlot?.id === slot.id
                                ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                                : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                            }`}
                          >
                            {slot.startTime.slice(0, 5)}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Booking Confirmation */}
                    {selectedSlot && (
                      <div className="mt-6 p-5 bg-blue-50 rounded-xl border border-blue-200 animate-scale-in">
                        <h4 className="font-semibold text-blue-800 mb-3">Confirm Appointment</h4>
                        <div className="text-sm text-blue-700 mb-3">
                          <p><strong>Date:</strong> {format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>
                          <p><strong>Time:</strong> {selectedSlot.startTime.slice(0, 5)} - {selectedSlot.endTime.slice(0, 5)}</p>
                          <p><strong>Fee:</strong> ₹{doctor.consultationFee}</p>
                        </div>
                        <textarea
                          value={bookingNotes}
                          onChange={(e) => setBookingNotes(e.target.value)}
                          placeholder="Add notes (optional)..."
                          className="w-full p-3 rounded-lg border border-blue-200 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                          rows={2}
                        />
                        {!isAuthenticated ? (
                          <button
                            onClick={() => navigate('/login')}
                            className="btn-primary w-full justify-center"
                          >
                            Login to Book
                          </button>
                        ) : user?.role !== 'PATIENT' ? (
                          <p className="text-sm text-amber-600 font-medium">Only patients can book appointments</p>
                        ) : (
                          <button
                            onClick={handleBook}
                            disabled={isBooking}
                            className="btn-primary w-full justify-center disabled:opacity-50"
                          >
                            {isBooking ? 'Booking...' : 'Confirm Booking'}
                          </button>
                        )}
                      </div>
                    )}

                    {bookingSuccess && (
                      <div className="mt-4 flex items-center gap-3 bg-green-50 text-green-700 p-4 rounded-xl animate-scale-in">
                        <Check className="w-5 h-5" />
                        Appointment booked successfully!
                      </div>
                    )}

                    {error && (
                      <div className="mt-4 flex items-center gap-3 bg-red-50 text-red-700 p-4 rounded-xl animate-scale-in">
                        <AlertCircle className="w-5 h-5" />
                        {error}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <div className="text-center py-10">
                        <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No reviews yet</p>
                      </div>
                    ) : (
                      reviews.map((review) => (
                        <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-teal-400 flex items-center justify-center text-white text-sm font-bold">
                                {review.patientName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">{review.patientName}</p>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-3.5 h-3.5 ${
                                        i < review.rating
                                          ? 'text-amber-400 fill-amber-400'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-gray-400">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {review.comment && (
                            <p className="text-sm text-gray-600 ml-13">{review.comment}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Hospital Info */}
            {doctor.hospital && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-4">Hospital</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <Stethoscope className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-800">{doctor.hospital.name}</p>
                      <p className="text-gray-500">{doctor.hospital.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-blue-500" />
                    <span className="text-gray-600">{doctor.hospital.city}</span>
                  </div>
                  {doctor.hospital.contactNumber && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-blue-500" />
                      <span className="text-gray-600">{doctor.hospital.contactNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Contact */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-800 mb-4">Contact</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-600">{doctor.email}</span>
                </div>
                {doctor.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-blue-500" />
                    <span className="text-gray-600">{doctor.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
