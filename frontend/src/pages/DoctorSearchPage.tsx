import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doctorService, hospitalService } from '../services';
import type { Doctor } from '../types';
import { Search, MapPin, Star, Clock, ChevronLeft, ChevronRight, Filter, Stethoscope } from 'lucide-react';

export default function DoctorSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const page = parseInt(searchParams.get('page') || '0');
  const specialization = searchParams.get('specialization') || '';
  const city = searchParams.get('city') || '';
  const name = searchParams.get('name') || '';
  const [searchName, setSearchName] = useState(name);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [page, specialization, city, name]);

  const loadFilters = async () => {
    try {
      const [specs, citiesList] = await Promise.all([
        doctorService.getSpecializations(),
        hospitalService.getCities(),
      ]);
      setSpecializations(specs || []);
      setCities(citiesList || []);
    } catch (e) {
      console.error('Failed to load filters', e);
    }
  };

  const loadDoctors = async () => {
    setIsLoading(true);
    try {
      const result = await doctorService.search({
        specialization: specialization || undefined,
        city: city || undefined,
        name: name || undefined,
        page,
        size: 9,
      });
      setDoctors(result.content);
      setTotalPages(result.totalPages);
      setTotalElements(result.totalElements);
    } catch (e) {
      console.error('Failed to load doctors', e);
    } finally {
      setIsLoading(false);
    }
  };

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '0');
    setSearchParams(params);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('name', searchName);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-2">Find Your Doctor</h1>
          <p className="text-blue-100">Search from our network of top-rated healthcare specialists</p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-6 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Search by doctor name..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
              />
            </div>
            <button type="submit" className="bg-white text-blue-600 px-6 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow-lg">
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden bg-white/20 text-white px-4 py-3.5 rounded-xl"
            >
              <Filter className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="font-bold text-gray-800 mb-4">Filters</h3>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-600 mb-2">Specialization</label>
                <select
                  value={specialization}
                  onChange={(e) => updateFilter('specialization', e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Specializations</option>
                  {specializations.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-600 mb-2">City</label>
                <select
                  value={city}
                  onChange={(e) => updateFilter('city', e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => {
                  setSearchParams({});
                  setSearchName('');
                }}
                className="w-full py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-800">{totalElements}</span> doctors found
              </p>
            </div>

            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-6 space-y-4">
                    <div className="skeleton h-16 w-16 rounded-full" />
                    <div className="skeleton h-5 w-3/4" />
                    <div className="skeleton h-4 w-1/2" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-10 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-20">
                <Stethoscope className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No doctors found</h3>
                <p className="text-gray-500">Try adjusting your search filters</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map((doctor) => (
                  <Link
                    key={doctor.id}
                    to={`/doctors/${doctor.id}`}
                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden card-hover group"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                          {doctor.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors truncate">
                            {doctor.name}
                          </h3>
                          <p className="text-sm text-blue-600 font-medium">{doctor.specialization}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            <span className="text-sm font-semibold text-gray-700">{doctor.rating}</span>
                            <span className="text-xs text-gray-400">({doctor.totalRatings})</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {doctor.experience} years experience
                        </div>
                        {doctor.hospital && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {doctor.hospital.name}, {doctor.hospital.city}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <span className="text-lg font-bold text-gray-800">₹{doctor.consultationFee}</span>
                        <span className="text-sm text-blue-600 font-semibold group-hover:underline">
                          View Profile →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => updateFilter('page', String(page - 1))}
                  disabled={page === 0}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => updateFilter('page', String(i))}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                      page === i
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => updateFilter('page', String(page + 1))}
                  disabled={page >= totalPages - 1}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
