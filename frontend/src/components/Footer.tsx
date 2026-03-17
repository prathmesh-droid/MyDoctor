import { Heart, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">MyDoctor</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your trusted healthcare appointment platform. Connecting patients with the best doctors for quality medical care.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-sm hover:text-teal-400 transition-colors">Home</Link></li>
              <li><Link to="/doctors" className="text-sm hover:text-teal-400 transition-colors">Find Doctors</Link></li>
              <li><Link to="/register" className="text-sm hover:text-teal-400 transition-colors">Register</Link></li>
              <li><Link to="/login" className="text-sm hover:text-teal-400 transition-colors">Login</Link></li>
            </ul>
          </div>

          {/* Specializations */}
          <div>
            <h3 className="text-white font-semibold mb-4">Specializations</h3>
            <ul className="space-y-2">
              <li><span className="text-sm">Cardiology</span></li>
              <li><span className="text-sm">Dermatology</span></li>
              <li><span className="text-sm">Pediatrics</span></li>
              <li><span className="text-sm">Neurology</span></li>
              <li><span className="text-sm">Orthopedics</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-teal-400" />
                support@mydoctor.com
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-teal-400" />
                +91-1800-123-4567
              </li>
              <li className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-teal-400" />
                Mumbai, India
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} MyDoctor. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <span className="hover:text-gray-300 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-gray-300 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-gray-300 cursor-pointer transition-colors">Cookie Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
