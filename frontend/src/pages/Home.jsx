import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Shield, Zap, Users, ArrowRight } from "lucide-react";

const Home = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-5 py-2 rounded-full text-sm font-semibold mb-8">
            <Zap className="w-4 h-4" />
            AI-Powered Civic Action
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-tight mb-6">
            Be the Hero Your
            <br />
            <span className="text-blue-600">City Needs.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-10">
            Report potholes, broken lights, garbage, water leaks and more.
            Our AI verifies your report and alerts the community in real-time.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-5">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg transition duration-300"
            >
              Start Reporting
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/map"
              className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg transition duration-300"
            >
              View Map
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-7xl mx-auto grid gap-8 md:grid-cols-3">
          {/* Card 1 */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mb-6">
              <Shield className="text-blue-600 w-7 h-7" />
            </div>

            <h3 className="text-2xl font-bold mb-3">
              AI Verification
            </h3>

            <p className="text-gray-600">
              Gemini AI analyzes every uploaded photo to detect fake reports
              and automatically prioritize urgent issues.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition">
            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mb-6">
              <Users className="text-green-600 w-7 h-7" />
            </div>

            <h3 className="text-2xl font-bold mb-3">
              Community Verified
            </h3>

            <p className="text-gray-600">
              Citizens vote and verify reports. Once confirmed, everyone can
              track progress until the issue is resolved.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center mb-6">
              <MapPin className="text-purple-600 w-7 h-7" />
            </div>

            <h3 className="text-2xl font-bold mb-3">
              Live Issue Tracking
            </h3>

            <p className="text-gray-600">
              View every reported issue on an interactive map and monitor its
              journey from Reported to Resolved.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;