import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  sendOTP,
  verifyOTP,
  resetPassword,
} from "../api/authApi";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");

  const [otp, setOtp] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const sendOtpHandler = async () => {
    try {
      setError("");
      setMessage("");

      await sendOTP({ email });

      setMessage(
        "OTP sent successfully to your email."
      );

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to send OTP."
      );
    }
  };

  const verifyOtpHandler = async () => {
    try {
      setError("");
      setMessage("");

      await verifyOTP({
        email,
        otp,
      });

      setMessage("OTP Verified.");

      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid OTP."
      );
    }
  };

  const resetPasswordHandler = async () => {
    try {
      setError("");
      setMessage("");

      if (newPassword.length < 8) {
        return setError(
          "Password must be at least 8 characters."
        );
      }

      if (
        newPassword !== confirmPassword
      ) {
        return setError(
          "Passwords do not match."
        );
      }

      await resetPassword({
        email,
        otp,
        newPassword,
      });

      alert(
        "Password Reset Successfully."
      );

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Reset failed."
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">

      <div className="card w-full max-w-md">

        <h2 className="mb-6 text-center text-2xl font-bold">
          Forgot Password
        </h2>

        {error && (
          <p className="mb-4 text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 text-green-600">
            {message}
          </p>
        )}

        {step === 1 && (
          <>
            <label className="label">
              Email Address
            </label>

            <input
              className="field mb-5"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

            <button
              className="btn-primary w-full"
              onClick={sendOtpHandler}
            >
              Send OTP
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <label className="label">
              Enter OTP
            </label>

            <input
              className="field mb-5"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value)
              }
            />

            <button
              className="btn-primary w-full"
              onClick={verifyOtpHandler}
            >
              Verify OTP
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <label className="label">
              New Password
            </label>

            <input
              type="password"
              className="field mb-4"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(
                  e.target.value
                )
              }
            />

            <label className="label">
              Confirm Password
            </label>

            <input
              type="password"
              className="field mb-6"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(
                  e.target.value
                )
              }
            />

            <button
              className="btn-primary w-full"
              onClick={
                resetPasswordHandler
              }
            >
              Reset Password
            </button>
          </>
        )}

      </div>

    </div>
  );
}