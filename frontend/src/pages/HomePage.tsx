import { Link } from 'react-router-dom';
import {
  Heart, Search, Calendar, Star, Shield, Clock,
  Users, ChevronRight, ArrowRight, Stethoscope,
  Brain, Bone, Baby, Activity, Eye
} from 'lucide-react';

const specializations = [
  { name: 'Cardiology', icon: Heart, color: 'from-red-500 to-pink-500', bgColor: 'bg-red-50' },
  { name: 'Neurology', icon: Brain, color: 'from-purple-500 to-indigo-500', bgColor: 'bg-purple-50' },
  { name: 'Orthopedics', icon: Bone, color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-50' },
  { name: 'Pediatrics', icon: Baby, color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-50' },
  { name: 'Dermatology', icon: Eye, color: 'from-cyan-500 to-teal-500', bgColor: 'bg-cyan-50' },
  { name: 'General Medicine', icon: Stethoscope, color: 'from-blue-500 to-sky-500', bgColor: 'bg-blue-50' },
];

const stats = [
  { label: 'Expert Doctors', value: '200+', icon: Stethoscope },
  { label: 'Happy Patients', value: '50K+', icon: Users },
  { label: 'Appointments', value: '100K+', icon: Calendar },
  { label: 'Patient Rating', value: '4.8★', icon: Star },
];

const steps = [
  { step: 1, title: 'Search Doctor', description: 'Find doctors by specialization, location, or name', icon: Search },
  { step: 2, title: 'Check Availability', description: 'View available time slots that fit your schedule', icon: Clock },
  { step: 3, title: 'Book Appointment', description: 'Confirm your appointment in just one click', icon: Calendar },
  { step: 4, title: 'Get Treatment', description: 'Visit the doctor and receive quality healthcare', icon: Activity },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center bg-gradient-to-br from-blue-900 via-blue-600 to-teal-500">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/10">
                <Shield className="w-4 h-4 text-teal-300" />
                Trusted by 50,000+ patients
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-6">
                Your Health,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300">
                  Our Priority
                </span>
              </h1>
              <p className="text-lg text-blue-100 mb-8 max-w-lg leading-relaxed">
                Book appointments with top-rated doctors in seconds. Access quality healthcare from the comfort of your home with MyDoctor.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/doctors"
                  className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                >
                  <Search className="w-5 h-5" />
                  Find a Doctor
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur text-white px-8 py-4 rounded-2xl font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all"
                >
                  Create Account
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4 animate-slide-in-right">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="glass-dark rounded-2xl p-6 text-center hover:bg-white/10 transition-all duration-300 group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <stat.icon className="w-8 h-8 text-teal-300 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                  <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                  <p className="text-sm text-blue-200">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Specializations Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Browse by <span className="gradient-text">Specialization</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Find the right specialist for your needs from our wide range of medical departments
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {specializations.map((spec, index) => (
              <Link
                key={index}
                to={`/doctors?specialization=${spec.name}`}
                className="group p-6 rounded-2xl border border-gray-100 hover:border-transparent hover:shadow-xl transition-all duration-300 text-center card-hover"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${spec.color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                  <spec.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm">{spec.name}</h3>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/doctors" className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition-all">
              View All Specializations
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Book your appointment in 4 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={index} className="relative text-center">
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-blue-200 to-transparent" />
                )}
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center mx-auto mb-5 shadow-lg">
                    <item.icon className="w-9 h-9 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm border-2 border-white left-1/2 ml-5">
                    {item.step}
                  </div>
                </div>
                <h3 className="font-bold text-gray-800 text-lg mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 via-blue-700 to-teal-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-400/10 rounded-full" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of patients who trust MyDoctor for their healthcare needs. Sign up today and book your first appointment.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-10 py-4 rounded-2xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl"
            >
              Sign Up for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/doctors"
              className="inline-flex items-center justify-center gap-2 bg-transparent text-white px-10 py-4 rounded-2xl font-semibold text-lg border-2 border-white/30 hover:bg-white/10 transition-all"
            >
              Browse Doctors
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
