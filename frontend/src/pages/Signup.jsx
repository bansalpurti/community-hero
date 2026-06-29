import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

const Signup = () => {
  const [error, setError] = useState("");
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSignup = async () => {
    try {
      await loginWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      setError("Failed to continue with Google.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-10 rounded-2xl shadow-xl">

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Join Community Hero
          </h2>

          <p className="mt-2 text-gray-600">
            Start reporting issues in your community.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded-lg mt-5">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleSignup}
          className="w-full mt-8 flex items-center justify-center gap-3 border border-gray-300 py-3 rounded-xl hover:bg-gray-100 transition font-semibold"
        >
          <FcGoogle size={24} />
          Continue with Google
        </button>

        <p className="text-center mt-6 text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary-600 font-bold"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Signup;