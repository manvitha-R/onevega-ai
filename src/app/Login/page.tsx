'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import loginImage from '../Login/logo.jpg';
import './Login.css';
import Link from 'next/link';
import { toast, ToastContainer } from 'react-toastify';
import Spinner from '../components/Spinner';
import { useTranslation } from 'react-i18next';

// Countdown Timer Component
const CountdownTimer: React.FC<{
  endTime: number | null;
  onExpire: () => void;
  label?: string;
}> = ({ endTime, onExpire, label }) => {
  const [secondsLeft, setSecondsLeft] = React.useState<number>(0);

  React.useEffect(() => {
    if (!endTime) return;
    const update = () => {
      const left = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) {
        onExpire();
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [endTime, onExpire]);

  if (!endTime || secondsLeft <= 0) return null;
  const min = Math.floor(secondsLeft / 60);
  const sec = secondsLeft % 60;
  return (
    <div className="countdown-timer" style={{ margin: '8px 0', color: '#313b96', fontWeight: 500 }}>
      {label ? `${label}: ` : ''}
      {min}:{sec.toString().padStart(2, '0')}
    </div>
  );
};

// Enhanced Error Message Component
const ErrorMessage: React.FC<{ message: string; type?: 'error' | 'warning' | 'info' }> = ({ message, type = 'error' }) => {
  if (!message) return null;

  const styles = {
    error: {
      color: '#dc3545',
      backgroundColor: '#f8d7da',
      border: '1px solid #f5c6cb',
    },
    warning: {
      color: '#856404',
      backgroundColor: '#fff3cd',
      border: '1px solid #ffeaa7',
    },
    info: {
      color: '#0c5460',
      backgroundColor: '#d1ecf1',
      border: '1px solid #bee5eb',
    }
  };

  return (
    <div style={{
      ...styles[type],
      borderRadius: '6px',
      padding: '12px',
      margin: '15px 0',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      textAlign: 'center'
    }}>
      <i className={`fas ${type === 'error' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}`}></i>
      {message}
    </div>
  );
};

// Fixed OTP Input Component with proper TypeScript handling
const OTPInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  length: number;
  disabled?: boolean;
}> = ({ value, onChange, length, disabled }) => {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const newVal = e.target.value.replace(/\D/g, '');
    if (newVal.length <= 1) {
      const otpArray = Array(length).fill('');
      for (let i = 0; i < value.length && i < length; i++) {
        otpArray[i] = value[i] || '';
      }
      
      otpArray[idx] = newVal;
      const newOtpValue = otpArray.join('').replace(/\s/g, '');
      onChange(newOtpValue);
      
      if (newVal && idx < length - 1) {
        setTimeout(() => {
          const next = document.getElementById(`otp-input-${idx + 1}`);
          if (next) (next as HTMLInputElement).focus();
        }, 10);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace') {
      const otpArray = Array(length).fill('');
      for (let i = 0; i < value.length && i < length; i++) {
        otpArray[i] = value[i] || '';
      }
      otpArray[idx] = '';
      onChange(otpArray.join('').replace(/\s/g, ''));
      
      if (!value[idx] && idx > 0) {
        setTimeout(() => {
          const prev = document.getElementById(`otp-input-${idx - 1}`);
          if (prev) (prev as HTMLInputElement).focus();
        }, 10);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pastedData);
  };

  const getInputStyle = (idx: number) => ({
    width: '55px',
    height: '55px',
    textAlign: 'center' as const,
    fontSize: '24px',
    fontWeight: '600',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    border: focusedIndex === idx ? '2px solid #313b96' : '2px solid #e1e5e9',
    borderRadius: '10px',
    outline: 'none',
    background: disabled ? '#f5f5f5' : '#fff',
    transition: 'all 0.2s ease',
    boxShadow: focusedIndex === idx ? '0 0 0 3px rgba(49, 59, 150, 0.1)' : '0 2px 8px rgba(0,0,0,0.08)',
    color: '#2d3748',
    lineHeight: '1',
    caretColor: '#313b96',
  });

  return (
    <div style={{ 
      display: 'flex', 
      gap: '12px', 
      justifyContent: 'center',
      margin: '30px 0',
      padding: '0 20px'
    }}>
      {Array.from({ length }).map((_, idx) => (
        <input
          key={idx}
          id={`otp-input-${idx}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={value[idx] || ''}
          onChange={e => handleChange(e, idx)}
          onKeyDown={e => handleKeyDown(e, idx)}
          onPaste={handlePaste}
          onFocus={() => setFocusedIndex(idx)}
          onBlur={() => setFocusedIndex(null)}
          disabled={disabled}
          autoComplete="off"
          style={getInputStyle(idx)}
        />
      ))}
    </div>
  );
};

// Button component to handle hover states properly
const HoverButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  style?: React.CSSProperties;
}> = ({ children, onClick, disabled = false, type = 'button', variant = 'primary', loading = false, style = {} }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getButtonStyle = () => {
    const baseStyle: React.CSSProperties = {
      border: 'none',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all 0.3s ease',
      minWidth: '180px',
      padding: '14px 50px',
      ...style
    };

    if (disabled) {
      return {
        ...baseStyle,
        background: 'linear-gradient(135deg, #d1d5db 0%, #9ca3af 100%)',
        color: '#fff',
        transform: 'none',
        boxShadow: 'none',
      };
    }

    if (variant === 'primary') {
      return {
        ...baseStyle,
        background: 'linear-gradient(135deg, #313b96 0%, #1e3a8a 100%)',
        color: '#fff',
        transform: isHovered ? 'translateY(-2px)' : 'translateY(-1px)',
        boxShadow: isHovered ? '0 6px 16px rgba(49, 59, 150, 0.4)' : '0 4px 12px rgba(49, 59, 150, 0.3)',
      };
    } else {
      return {
        ...baseStyle,
        background: isHovered ? '#313b96' : 'transparent',
        color: isHovered ? '#fff' : '#313b96',
        border: '1px solid #313b96',
        padding: '10px 24px',
        minWidth: 'auto',
      };
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={getButtonStyle()}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {loading ? (
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <i className="fas fa-spinner fa-spin"></i>
          {typeof children === 'string' ? 'Loading...' : children}
        </span>
      ) : children}
    </button>
  );
};

// Define form states to prevent double form display
type FormState = 'email-login' | 'phone-entry' | 'phone-verify' | 'signup' | 'forgot-email' | 'forgot-otp' | 'forgot-reset';

export default function Login() {
  // CONSOLIDATED STATE: Single state to control which form is displayed
  const [currentForm, setCurrentForm] = useState<FormState>('email-login');
  
  const { i18n, t } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');

  // Enhanced forgot password state
  const [resetOtpExpiryTime, setResetOtpExpiryTime] = useState<number | null>(null);
  const [resetOtpCooldown, setResetOtpCooldown] = useState<number>(0);
  const [resetOtpError, setResetOtpError] = useState('');

  // Signup state
  const [signupUserName, setSignupUserName] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupRole, setSignupRole] = useState('user');
  const [signupLanguage, setSignupLanguage] = useState('en');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);

  // OTP management state
  const [otpExpiryTime, setOtpExpiryTime] = useState<number | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [otpAttempts, setOtpAttempts] = useState<number>(0);
  const [maxOtpAttempts] = useState<number>(3);
  const [isOtpBlocked, setIsOtpBlocked] = useState<boolean>(false);
  const [otpBlockTime, setOtpBlockTime] = useState<number | null>(null);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');

  const router = useRouter();


  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL; 
    
    const EXCEL_API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

  // Reset OTP error when OTP changes
  useEffect(() => {
    if (otp && otpError) {
      setOtpError('');
    }
  }, [otp, otpError]);

  // Reset forgot password OTP error when OTP changes
  useEffect(() => {
    if (resetOtp && resetOtpError) {
      setResetOtpError('');
    }
  }, [resetOtp, resetOtpError]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Reset OTP cooldown timer
  useEffect(() => {
    if (resetOtpCooldown > 0) {
      const timer = setTimeout(() => {
        setResetOtpCooldown(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resetOtpCooldown]);

  // OTP block timer
  useEffect(() => {
    if (isOtpBlocked && otpBlockTime) {
      const checkBlock = () => {
        const now = Date.now();
        if (now >= otpBlockTime) {
          setIsOtpBlocked(false);
          setOtpBlockTime(null);
          setOtpAttempts(0);
          setOtpError('');
        }
      };

      checkBlock();
      const timer = setInterval(checkBlock, 1000);
      return () => clearInterval(timer);
    }
  }, [isOtpBlocked, otpBlockTime]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleSignupPasswordVisibility = () => {
    setShowSignupPassword(!showSignupPassword);
  };

  const toggleSignupConfirmPasswordVisibility = () => {
    setShowSignupConfirmPassword(!showSignupConfirmPassword);
  };

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword(!showNewPassword);
  };

  const toggleConfirmNewPasswordVisibility = () => {
    setShowConfirmNewPassword(!showConfirmNewPassword);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    setSignupLanguage(lang);
    i18n.changeLanguage(lang);
    document.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  // Reset all form states and go back to email login
  const resetToEmailLogin = () => {
    setCurrentForm('email-login');
    setOtp('');
    setPhoneNumber('');
    setOtpExpiryTime(null);
    setResendCooldown(0);
    setOtpAttempts(0);
    setIsOtpBlocked(false);
    setOtpBlockTime(null);
    setOtpError('');
    setOtpSuccess('');
    setForgotEmail('');
    setResetOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetToken('');
    setResetOtpExpiryTime(null);
    setResetOtpCooldown(0);
    setResetOtpError('');
  };

  // Enhanced Forgot Password Functions
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);
    setResetOtpError('');

    try {
      const response = await fetch(`${API_BASE_URL}/client-users/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await response.json();
      console.log('Forgot Password Response:', data);

      if (response.ok) {
        toast.success('OTP sent to your email address!');
        setCurrentForm('forgot-otp');
        
        // Set 10-minute expiry time for reset OTP
        const expiryTime = Date.now() + 10 * 60 * 1000;
        setResetOtpExpiryTime(expiryTime);
        
        // Set 60-second cooldown for resend
        setResetOtpCooldown(60);
      } else {
        toast.error(`Error: ${data.message || 'Failed to send reset email'}`);
      }
    } catch (error) {
      console.error('Error during forgot password:', error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetOtp || resetOtp.length !== 6) {
      setResetOtpError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (resetOtpExpiryTime && Date.now() > resetOtpExpiryTime) {
      setResetOtpError("OTP expired. Please request a new one.");
      return;
    }

    setLoading(true);
    setResetOtpError('');

    try {
      const response = await fetch(`${API_BASE_URL}/client-users/verify-reset-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
         "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({
          email: forgotEmail,
          otp: resetOtp
        }),
      });

      const data = await response.json();
      console.log('Verify Reset OTP Response:', data);

      if (response.ok) {
        toast.success('OTP verified successfully!');
        setResetToken(data.reset_token || '');
        setCurrentForm('forgot-reset');
        setResetOtpExpiryTime(null);
      } else {
        setResetOtp('');
        setResetOtpError(`Invalid OTP. Please try again.`);
      }
    } catch (error) {
      console.error('Error during OTP verification:', error);
      setResetOtpError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (resetOtpCooldown > 0) {
      setResetOtpError(`Please wait ${resetOtpCooldown} seconds before requesting a new OTP.`);
      return;
    }

    setLoading(true);
    setResetOtpError('');

    try {
      const response = await fetch(`${API_BASE_URL}/client-users/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('New OTP sent to your email!');
        
        const expiryTime = Date.now() + 10 * 60 * 1000;
        setResetOtpExpiryTime(expiryTime);
        setResetOtpCooldown(60);
        setResetOtp('');
      } else {
        setResetOtpError(`Error: ${data.message || 'Failed to resend OTP'}`);
      }
    } catch (error) {
      console.error('Error resending OTP:', error);
      setResetOtpError('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetOtpExpiry = () => {
    setResetOtpError("OTP expired. Please request a new one.");
    setResetOtpExpiryTime(null);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || !confirmNewPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords don't match.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/client-users/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({
          email: forgotEmail,
          otp: resetOtp,
          new_password: newPassword,
          confirm_password: confirmNewPassword,
          ...(resetToken && { reset_token: resetToken })
        }),
      });

      const data = await response.json();
      console.log('Reset Password Response:', data);

      if (response.ok) {
        toast.success('Password reset successfully! Please login with your new password.');
        resetToEmailLogin();
      } else {
        toast.error(`Error: ${data.message || 'Failed to reset password'}`);
      }
    } catch (error) {
      console.error('Error during password reset:', error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (signupPassword !== signupConfirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    if (signupUserName.trim().length < 3) {
      toast.error("Username must be at least 3 characters long");
      return;
    }

    if (signupPassword.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      const submissionData = {
        username: signupUserName.trim(),
        name: signupName.trim(),
        email: signupEmail.trim().toLowerCase(),
        phone_number: signupPhone.trim(),
        password: signupPassword,
        role: signupRole,
        language: signupLanguage,
        subscription: 'Trial',
      };

      console.log('Submitting:', submissionData);

      const response = await fetch(`${API_BASE_URL}/client-users/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
         "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify(submissionData),
      });

      let responseData;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        responseData = await response.json();
      } else {
        responseData = { message: await response.text() };
      }

      if (response.ok) {
        toast.success('Account created successfully! Please login.', {
          autoClose: 4000
        });

        setSignupUserName('');
        setSignupName('');
        setSignupEmail('');
        setSignupPhone('');
        setSignupPassword('');
        setSignupConfirmPassword('');
        setSignupRole('user');
        setSignupLanguage('en');

        setTimeout(() => {
          setCurrentForm('email-login');
        }, 1000);

      } else {
        let errorMessage = 'Failed to create account';

        if (response.status === 400) {
          if (errorMessage.toLowerCase().includes('trial subscription')) {
            errorMessage = `${errorMessage}\n\nOptions:\n• Use a different email/phone number\n• Contact support to upgrade to GOLD plan`;
          }
        } else if (response.status === 409) {
          errorMessage = 'An account with this email or username already exists';
        } else if (response.status === 429) {
          errorMessage = 'Too many signup attempts. Please try again later';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later';
        }

        toast.error(errorMessage, {
          autoClose: 8000
        });

        if (responseData.errors) {
          console.error('Validation errors:', responseData.errors);
        }
      }
    } catch (error) {
      console.error('Error during signup:', error);

      let errorMessage = 'Network error. Please check your connection and try again.';

      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
      }

      toast.error(errorMessage, {
        autoClose: 6000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/client-users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('API Response:', data);

      if (response.status === 200 && data.user_id) {
        const userName = data.user_name ? data.user_name.trim() : "Unknown User";

        if (typeof window !== 'undefined') {
          sessionStorage.setItem('currentUserData', JSON.stringify({
            email: data.email,
            userId: data.user_id,
            userRole: data.role,
            userName: userName
          }));
        }

        console.log("Stored User Name:", userName);

        toast.success('Login successful!');
        setTimeout(() => {
          const role = data.role?.toLowerCase();
          if (role === 'admin') {
            router.push('/Consultant');
          } else if (role === 'user') {
            router.push('/Consultant');
          } else if (role === 'consultant') {
            router.push('/Consultant');
          } else {
            router.push('/Consultant');
          }
        }, 2000);
      } else {
        console.error('Login failed:', data);
        toast.error(`Login failed: ${data.message || 'Invalid credentials.'}`);
      }
    } catch (error) {
      console.error('Error during login:', error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced OTP functions with clear error messages
  const handleSendOtp = async () => {
    if (!phoneNumber) {
      setOtpError("Please enter your phone number.");
      return;
    }

    if (isOtpBlocked) {
      const remainingTime = Math.ceil((((otpBlockTime ?? Date.now()) - Date.now()) / 1000) / 60);
      setOtpError(`Maximum OTP attempts exceeded. Try again in ${remainingTime} minutes.`);
      return;
    }

    if (resendCooldown > 0) {
      setOtpError(`Please wait ${resendCooldown} seconds before requesting a new OTP.`);
      return;
    }

    setLoading(true);
    setOtpError('');

    try {
      const response = await fetch(`${API_BASE_URL}/client-users/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      const data = await response.json();

      if (response.status === 200) {
        setOtpSuccess('OTP sent successfully to your phone!');
        setCurrentForm('phone-verify');

        const expiryTime = Date.now() + 10 * 60 * 1000;
        setOtpExpiryTime(expiryTime);
        setResendCooldown(60);
        setOtp('');
      } else {
        setOtpError(`Failed to send OTP: ${data.message || 'Unknown error.'}`);
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      setOtpError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setOtpError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (isOtpBlocked) {
      const remainingTime = Math.ceil(((otpBlockTime ?? Date.now()) - Date.now()) / 1000 / 60);
      setOtpError(`Maximum OTP attempts exceeded. Try again in ${remainingTime} minutes.`);
      return;
    }

    if (otpExpiryTime && Date.now() > otpExpiryTime) {
      setOtpError("OTP expired. Please request a new one.");
      return;
    }

    setLoading(true);
    setOtpError('');

    try {
      const response = await fetch(`${API_BASE_URL}/client-users/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify({ phone_number: phoneNumber, otp }),
      });

      const data = await response.json();

      if (response.status === 200 && data.user_id) {
        setOtpAttempts(0);
        setOtpError('');

        const userName = data.user_name ? data.user_name.trim() : "Unknown User";

        if (typeof window !== 'undefined') {
          sessionStorage.setItem('currentUserData', JSON.stringify({
            email: data.email,
            userId: data.user_id,
            userRole: data.role,
            userName: userName
          }));
        }

        toast.success('OTP verified successfully!');
        setTimeout(() => {
          router.push('/Consultant');
        }, 2000);
      } else {
        const newAttempts = otpAttempts + 1;
        setOtpAttempts(newAttempts);

        if (newAttempts >= maxOtpAttempts) {
          setIsOtpBlocked(true);
          const blockTime = Date.now() + 30 * 60 * 1000;
          setOtpBlockTime(blockTime);
          setOtpError(`Maximum OTP attempts exceeded. Account blocked for 30 minutes.`);
        } else {
          setOtp('');
          setOtpError(`Invalid OTP. ${maxOtpAttempts - newAttempts} attempts remaining.`);
        }
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setOtpError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpExpiry = () => {
    setOtpError("OTP expired. Please request a new one.");
    setOtpExpiryTime(null);
  };

  // SINGLE RENDER FUNCTION - NO MORE NESTED CONDITIONALS
  const renderCurrentForm = () => {
    switch (currentForm) {
      case 'email-login':
        return (
          <>
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <i className="fas fa-envelope"></i>
              </div>

              <div className="input-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <i
                    className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: '#313b96',
                    }}
                    onClick={togglePasswordVisibility}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Language</label>
                <select value={signupLanguage} onChange={handleLanguageChange} required>
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>

              <div className="forgot-password">
                <span
                  onClick={() => setCurrentForm('forgot-email')}
                  style={{ cursor: 'pointer', color: '#313b96' }}
                >
                  Forgot password?
                </span>
              </div>
              <button type="submit" disabled={loading}>Login now</button>
            </form>

            <div style={{ margin: '10px 0', textAlign: 'center' }}>or</div>

            <button
              onClick={() => setCurrentForm('phone-entry')}
              style={{ marginTop: '5px', color: "#313b96" }}
            >
              Sign in with Phone Number
            </button>
          </>
        );

      case 'phone-entry':
        return (
          <div className="otp-phone-screen">
            <h3>Sign in with Phone</h3>
            <div className="input-group">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
              <i className="fas fa-phone"></i>
            </div>

            <ErrorMessage message={otpError} type="error" />

            <button
              type="button"
              onClick={handleSendOtp}
              className="submit-button"
              disabled={loading || resendCooldown > 0 || isOtpBlocked}
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>

            <div style={{ margin: '10px 0', textAlign: 'center' }}>or</div>
            <button onClick={() => setCurrentForm('email-login')} style={{ color: "#313b96" }}>
              Sign in with Email
            </button>
          </div>
        );

      case 'phone-verify':
        return (
          <div style={{ 
            padding: '35px 30px', 
            textAlign: 'center',
            background: '#fff',
            borderRadius: '16px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
            minWidth: '480px',
            maxWidth: '520px',
            margin: '0 auto'
          }}>
            <h3 style={{ 
              color: '#313b96', 
              marginBottom: '8px',
              fontSize: '28px',
              fontWeight: '700',
              letterSpacing: '-0.5px'
            }}>Verify OTP</h3>
            <p style={{
              color: '#6b7280',
              marginBottom: '35px',
              fontSize: '15px',
              lineHeight: '1.6',
              fontWeight: '400'
            }}>
              Enter the 6-digit code sent to<br />
              <strong style={{ color: '#374151', fontWeight: '600' }}>{phoneNumber}</strong>
            </p>

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '20px', 
                color: '#374151',
                fontSize: '16px',
                fontWeight: '600'
              }}>Enter OTP</label>
              <OTPInput
                value={otp}
                onChange={setOtp}
                length={6}
                disabled={loading || isOtpBlocked}
              />
            </div>

            <div style={{ margin: '20px 0' }}>
              <CountdownTimer
                endTime={otpExpiryTime}
                onExpire={handleOtpExpiry}
                label="OTP expires in"
              />
            </div>

            <ErrorMessage message={otpError} type="error" />

            {otpSuccess && (
              <ErrorMessage message={otpSuccess} type="info" />
            )}

            {otpAttempts > 0 && !isOtpBlocked && (
              <ErrorMessage 
                message={`${maxOtpAttempts - otpAttempts} attempts remaining`} 
                type="warning" 
              />
            )}

            <div style={{ margin: '25px 0 15px 0' }}>
              <HoverButton
                onClick={handleVerifyOtp}
                disabled={Boolean(loading || isOtpBlocked || !otp || otp.length !== 6 || (otpExpiryTime && Date.now() > otpExpiryTime))}
                loading={loading}
                variant="primary"
              >
                Verify OTP
              </HoverButton>
            </div>

            {resendCooldown === 0 && (
              <div style={{ marginTop: '25px', textAlign: 'center' }}>
                <span style={{ 
                  color: '#6b7280', 
                  fontSize: '14px', 
                  display: 'block', 
                  marginBottom: '12px',
                  fontWeight: '400'
                }}>
                  Didn't receive the code?
                </span>
                <HoverButton
                  onClick={handleSendOtp}
                  disabled={isOtpBlocked || loading}
                  variant="secondary"
                >
                  Resend OTP
                </HoverButton>
              </div>
            )}

            {resendCooldown > 0 && (
              <div style={{ 
                marginTop: '25px', 
                color: '#6b7280', 
                fontSize: '14px',
                fontWeight: '400',
                padding: '12px 20px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <i className="fas fa-clock" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                Resend available in {resendCooldown} seconds
              </div>
            )}

            <div style={{ margin: '30px 0 0 0', textAlign: 'center' }}>
              <button 
                onClick={() => setCurrentForm('email-login')} 
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  cursor: 'pointer',
                  fontSize: '14px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  margin: '0 auto',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  transition: 'all 0.2s ease'
                }}
              >
                <i className="fas fa-arrow-left"></i> Back to Email Login
              </button>
            </div>
          </div>
        );

      case 'signup':
        return (
          <form onSubmit={handleSignup} className="compact-form">
            <div className="form-grid">
              <div className="form-group">
                <label>User Name</label>
                <input
                  type="text"
                  placeholder="User Name"
                  value={signupUserName}
                  onChange={(e) => setSignupUserName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  placeholder="Name"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="password-input">
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                  <i
                    className={`fas ${showSignupPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                    onClick={toggleSignupPasswordVisibility}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <div className="confirm-password-input">
                  <input
                    type={showSignupConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    required
                  />
                  <i
                    className={`fas ${showSignupConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                    onClick={toggleSignupConfirmPasswordVisibility}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  value={signupRole}
                  onChange={(e) => setSignupRole(e.target.value)}
                  required
                >
                  <option value="user">End User</option>
                  <option value="consultant">Consultant</option>
                </select>
              </div>
              <div className="form-group">
                <label>Language</label>
                <select value={signupLanguage} onChange={handleLanguageChange} required>
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              Create Account
            </button>

            <div className="switch-auth">
              Already have an account? <span onClick={() => setCurrentForm('email-login')}>Sign in</span>
            </div>
          </form>
        );

      case 'forgot-email':
        return (
          <div className="forgot-password-container">
            <h3>Reset Password</h3>
            <form onSubmit={handleForgotPassword}>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
                <i className="fas fa-envelope"></i>
              </div>
              <button type="submit" disabled={loading} className="mt-4">
                Send Reset OTP
              </button>
            </form>
            <div style={{ margin: '20px 0', textAlign: 'center' }}>
              <button
                onClick={resetToEmailLogin}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#313b96',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Back to Login
              </button>
            </div>
          </div>
        );

      case 'forgot-otp':
        return (
          <div style={{
            padding: '35px 30px',
            textAlign: 'center',
            background: '#fff',
            borderRadius: '16px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
            minWidth: '480px',
            maxWidth: '520px',
            margin: '0 auto'
          }}>
            <h3 style={{ 
              color: '#313b96', 
              marginBottom: '8px',
              fontSize: '28px',
              fontWeight: '700',
              letterSpacing: '-0.5px'
            }}>Verify Reset Code</h3>
            <p style={{ 
              marginBottom: '35px', 
              color: '#6b7280',
              fontSize: '15px',
              lineHeight: '1.6',
              fontWeight: '400'
            }}>
              Enter the 6-digit code sent to<br />
              <strong style={{ color: '#374151', fontWeight: '600' }}>{forgotEmail}</strong>
            </p>

            <form onSubmit={handleVerifyResetOtp}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '20px', 
                  color: '#374151',
                  fontSize: '16px',
                  fontWeight: '600'
                }}>Enter OTP</label>
                <OTPInput
                  value={resetOtp}
                  onChange={setResetOtp}
                  length={6}
                  disabled={loading}
                />
              </div>

              <div style={{ margin: '20px 0' }}>
                <CountdownTimer
                  endTime={resetOtpExpiryTime}
                  onExpire={handleResetOtpExpiry}
                  label="OTP expires in"
                />
              </div>

              <ErrorMessage message={resetOtpError} type="error" />

              <div style={{ margin: '25px 0 15px 0' }}>
                <HoverButton
                  type="submit"
                  disabled={loading || !resetOtp || resetOtp.length !== 6}
                  loading={loading}
                  variant="primary"
                >
                  Verify OTP
                </HoverButton>
              </div>
            </form>

            {resetOtpCooldown === 0 && (
              <div style={{ marginTop: '25px', textAlign: 'center' }}>
                <span style={{ 
                  color: '#6b7280', 
                  fontSize: '14px', 
                  display: 'block', 
                  marginBottom: '12px',
                  fontWeight: '400'
                }}>
                  Didn't receive the code?
                </span>
                <HoverButton
                  onClick={handleResendResetOtp}
                  disabled={loading}
                  variant="secondary"
                >
                  Resend OTP
                </HoverButton>
              </div>
            )}

            {resetOtpCooldown > 0 && (
              <div style={{ 
                marginTop: '25px', 
                color: '#6b7280', 
                fontSize: '14px',
                fontWeight: '400',
                padding: '12px 20px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <i className="fas fa-clock" style={{ marginRight: '6px', color: '#9ca3af' }}></i>
                Resend available in {resetOtpCooldown} seconds
              </div>
            )}
            
            <div style={{ margin: '20px 0', textAlign: 'center' }}>
              <button
                onClick={resetToEmailLogin}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#313b96',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Back to Login
              </button>
            </div>
          </div>
        );

      case 'forgot-reset':
        return (
          <div className="forgot-password-container">
            <h3>Reset Password</h3>
            <form onSubmit={handleResetPassword}>
              <div className="input-group">
                <label>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <i
                    className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: '#313b96',
                    }}
                    onClick={toggleNewPasswordVisibility}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmNewPassword ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                  <i
                    className={`fas ${showConfirmNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: '#313b96',
                    }}
                    onClick={toggleConfirmNewPasswordVisibility}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="mt-4">
                Reset Password
              </button>
            </form>
            
            <div style={{ margin: '20px 0', textAlign: 'center' }}>
              <button
                onClick={resetToEmailLogin}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#313b96',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Back to Login
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="login-page">
      {loading && (
        <div className="spinner-overlay">
          <Spinner />
        </div>
      )}
      <div className="image-section">
        <div className="overlay">
          <h1>Global Business Solutions <br />with <span>AI Agent</span></h1>
          <div className="form-container">
            <Image src={loginImage} alt="Login" className="logo" />

            {/* Show tab navigation only for login and signup forms */}
            {(currentForm === 'email-login' || currentForm === 'phone-entry' || currentForm === 'phone-verify' || currentForm === 'signup') && (
              <div className="tab-navigation">
                <button
                  className={`tab-button ${['email-login', 'phone-entry', 'phone-verify'].includes(currentForm) ? 'active' : ''}`}
                  onClick={() => setCurrentForm('email-login')}
                >
                  LOGIN
                </button>
                <button
                  className={`tab-button ${currentForm === 'signup' ? 'active' : ''}`}
                  onClick={() => setCurrentForm('signup')}
                >
                  SIGN UP
                </button>
              </div>
            )}

            {/* Render the current form - SINGLE FORM DISPLAY */}
            {renderCurrentForm()}
          </div>
        </div>
      </div>
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar />
    </div>
  );
}