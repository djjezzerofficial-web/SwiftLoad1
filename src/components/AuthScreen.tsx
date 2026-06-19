import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Mail, Lock, Eye, EyeOff, Check, X, ArrowRight, AlertCircle, HelpCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, UserRole, KYCStatus } from '../types';
import { dbService } from '../services/dbService';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, loginWithGoogle } from '../firebase';

interface AuthScreenProps {
  onAuthSuccess: (userProfile: UserProfile) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Sign up role selection (leads to further setup or sets default)
  const [signUpRole, setSignUpRole] = useState<'individual_shipper' | 'corporate_shipper' | 'owner_driver' | 'fleet_manager'>('individual_shipper');
  
  // Validation States
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Forgot password modal errors
  const [forgotError, setForgotError] = useState('');

  // Load remembered inputs if stored
  useEffect(() => {
    const saved = localStorage.getItem('loadmate_remembered_email');
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  // Regex validations
  const validateEmailFormat = (val: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(val);
  };

  // Password Strength check criteria
  const getPasswordMetrics = (pass: string) => {
    return {
      length: pass.length >= 8,
      hasUpper: /[A-Z]/.test(pass),
      hasLower: /[a-z]/.test(pass),
      hasNumber: /[0-9]/.test(pass),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    };
  };

  const metrics = getPasswordMetrics(password);
  const passedCount = Object.values(metrics).filter(Boolean).length;
  
  const getStrengthLabel = () => {
    if (password.length === 0) return { label: 'Empty', color: 'bg-neutral-800 text-neutral-400' };
    if (passedCount <= 2) return { label: 'Weak', color: 'bg-red-500/20 text-red-400' };
    if (passedCount <= 4) return { label: 'Medium', color: 'bg-amber-500/20 text-amber-450' };
    return { label: 'Strong', color: 'bg-emerald-500/20 text-emerald-400' };
  };

  const strength = getStrengthLabel();

  // Demo user quick login hooks
  const handleQuickLogin = async (demoEmail: string, roleName: string) => {
    setEmail(demoEmail);
    setPassword('DemoPass123!');
    setIsLogin(true);
    setErrors({});
    setIsSubmitted(true);
    setIsLoading(true);
    
    try {
      // 1. Attempt Firebase Login
      const result = await signInWithEmailAndPassword(auth, demoEmail, 'DemoPass123!');
      const uid = result.user.uid;
      let found = await dbService.getProfile(uid);
      if (!found) {
        found = {
          userId: uid,
          fullName: demoEmail.includes('bbrew') ? 'Botswana Breweries Pty Ltd' : 'Kabo Letsholathebe',
          email: demoEmail,
          role: (demoEmail.includes('bbrew') ? 'corporate_shipper' : 'owner_driver') as UserRole,
          kycStatus: 'verified' as KYCStatus,
          kycDocuments: demoEmail.includes('bbrew') 
            ? { nationalId: '12345', bankAccount: 'FNBB-910291-BW' }
            : { driverLicense: 'DL-9821', roadworthyCert: 'DRTS-RW-491', insurancePolicy: 'INS-SAD-9201' },
          phone: demoEmail.includes('bbrew') ? '+267 395 1234' : '+267 7145 9210',
          trustScore: demoEmail.includes('bbrew') ? 98 : 96,
          createdAt: new Date().toISOString()
        };
        await dbService.createOrUpdateProfile(found);
      }
      
      if (rememberMe) {
        localStorage.setItem('loadmate_remembered_email', demoEmail);
      } else {
        localStorage.removeItem('loadmate_remembered_email');
      }
      onAuthSuccess(found);
    } catch (err: any) {
      // 2. Fallback to create account if user not registered yet
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        try {
          const result = await createUserWithEmailAndPassword(auth, demoEmail, 'DemoPass123!');
          const uid = result.user.uid;
          const found = {
            userId: uid,
            fullName: demoEmail.includes('bbrew') ? 'Botswana Breweries Pty Ltd' : 'Kabo Letsholathebe',
            email: demoEmail,
            role: (demoEmail.includes('bbrew') ? 'corporate_shipper' : 'owner_driver') as UserRole,
            kycStatus: 'verified' as KYCStatus,
            kycDocuments: demoEmail.includes('bbrew') 
              ? { nationalId: '12345', bankAccount: 'FNBB-910291-BW' }
              : { driverLicense: 'DL-9821', roadworthyCert: 'DRTS-RW-491', insurancePolicy: 'INS-SAD-9201' },
            phone: demoEmail.includes('bbrew') ? '+267 395 1234' : '+267 7145 9210',
            trustScore: demoEmail.includes('bbrew') ? 98 : 96,
            createdAt: new Date().toISOString()
          };
          await dbService.createOrUpdateProfile(found);
          onAuthSuccess(found);
        } catch (regErr: any) {
          console.error("Auto signup quick-auth exception: ", regErr);
          setErrors({ email: regErr.message });
        }
      } else {
        console.error("Quick login exception: ", err);
        setErrors({ email: err.message });
      }
    } finally {
      setIsSubmitted(false);
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setErrors({});
    try {
      const googleUser = await loginWithGoogle();
      if (googleUser) {
        let found = await dbService.getProfile(googleUser.uid);
        if (!found) {
          found = {
            userId: googleUser.uid,
            fullName: googleUser.displayName || googleUser.email?.split('@')[0].toUpperCase() || 'Verified Member',
            email: googleUser.email || '',
            role: 'individual_shipper',
            kycStatus: 'verified',
            kycDocuments: { nationalId: 'GOOGLE-OAUTH' },
            phone: googleUser.phoneNumber || '+267 7100 0000',
            trustScore: 98,
            createdAt: new Date().toISOString()
          };
          await dbService.createOrUpdateProfile(found);
        }
        onAuthSuccess(found);
      }
    } catch (err: any) {
      console.error("Google Auth error: ", err);
      setErrors({ email: err.message || 'Google Authentication failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'Please fill out your cargo email address';
    } else if (!validateEmailFormat(email)) {
      newErrors.email = 'Please enter a valid email address (e.g. name@domain.bw)';
    }

    if (!password) {
      newErrors.password = 'Authentication requires a password';
    } else if (!isLogin && password.length < 8) {
      newErrors.password = 'Security password must be at least 8 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    // Keep track of email if Remember Me checked
    if (rememberMe) {
      localStorage.setItem('loadmate_remembered_email', email);
    } else {
      localStorage.removeItem('loadmate_remembered_email');
    }

    if (isLogin) {
      try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const uid = credential.user.uid;
        let userDetails = await dbService.getProfile(uid);
        
        if (!userDetails) {
          userDetails = {
            userId: uid,
            fullName: email.split('@')[0].toUpperCase(),
            email: email,
            role: (email.includes('.gov') || email.includes('admin') ? 'admin' : 'individual_shipper') as UserRole,
            kycStatus: 'verified' as KYCStatus,
            kycDocuments: { nationalId: '9901-BW' },
            phone: '+267 7100 0000',
            trustScore: 95,
            createdAt: new Date().toISOString()
          };
          await dbService.createOrUpdateProfile(userDetails);
        }
        onAuthSuccess(userDetails);
      } catch (err: any) {
        console.error("Firebase Sign-In Exception: ", err);
        let errMsg = err.message;
        if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
          errMsg = 'Invalid email address or passcode. Please check your credentials or register an account.';
        }
        setErrors({ email: errMsg });
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = credential.user.uid;
        const registeredUser: UserProfile = {
          userId: uid,
          fullName: email.split('@')[0].toUpperCase(),
          email: email,
          role: signUpRole as UserRole,
          kycStatus: 'pending' as KYCStatus,
          kycDocuments: {},
          phone: '+267 7000 0000',
          trustScore: 70, // Standard entry rating prior to validation
          createdAt: new Date().toISOString()
        };

        await dbService.createOrUpdateProfile(registeredUser);
        onAuthSuccess(registeredUser);
      } catch (err: any) {
        console.error("Firebase Sign-Up Exception: ", err);
        let errMsg = err.message;
        if (err.code === 'auth/email-already-in-use') {
          errMsg = 'This email address is already registered in our SADC manifest directory.';
        }
        setErrors({ email: errMsg });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmailFormat(forgotEmail)) return;
    setForgotError('');
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotSent(true);
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotSent(false);
        setForgotEmail('');
        setForgotError('');
      }, 3500);
    } catch (err: any) {
      console.error("Firebase Password Reset Exception: ", err);
      let errMsg = err.message;
      if (err.code === 'auth/user-not-found') {
        errMsg = 'No registered SADC transport accounts found under this email.';
      }
      setForgotError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-slate-950 text-slate-100 flex items-center justify-center py-10 px-4 select-none relative overflow-hidden">
      {/* Background vector glow or cosmic grid patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.06),transparent_65%)] pointer-events-none" />
      <div className="absolute top-10 left-10 w-72 h-72 bg-amber-550/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-600/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* BRAND PROMO SECTION */}
        <div className="md:col-span-5 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-xs font-mono">
            <Shield className="w-3.5 h-3.5" />
            <span>EX-ANTE ESCROW PLATFORM</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 via-amber-200 to-white bg-clip-text text-transparent">
              SwiftLoad
            </h1>
            <p className="text-sm font-semibold text-amber-500 bg-amber-500/10 border border-amber-550/20 px-2 py-0.5 rounded w-fit tracking-wide uppercase font-mono italic">
              "We do the heavy lifting for you"
            </p>
            <p className="text-slate-300 text-sm leading-relaxed font-sans font-medium">
              Your logistics marketplace with a performance-driven escrow system for your financial security. Large vehicle variety, high frequency, zero friction contracting. Expedite your return. Connect with our verified users.
            </p>
          </div>

          {/* SADC Compliant points */}
          <div className="space-y-3.5 pt-4 text-xs font-sans">
            {[
              { title: 'Botswana DRTS Regulated', desc: 'Compliant driver checkouts and document verification.' },
              { title: 'Secure Vault Settlement', desc: 'No transaction disputes or unpaid miles.' },
              { title: 'Interactive Dispatch Map', desc: 'Simulated real-time GPS checkins.' }
            ].map((pt, i) => (
              <div key={i} className="flex gap-2.5 items-start">
                <Check className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block">{pt.title}</span>
                  <span className="text-slate-450 text-[11px] font-mono leading-none">{pt.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AUTH CARD SECTION */}
        <div className="md:col-span-7 bg-slate-900 border border-slate-800 shadow-2xl rounded-2xl overflow-hidden p-6 sm:p-8 space-y-6 relative">
          
          {/* Header switch layout tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-850">
            <button
              type="button"
              onClick={() => { setIsLogin(true); setErrors({}); }}
              className={`flex-1 py-2 text-center text-xs font-extrabold font-sans rounded-lg transition-all outline-none ${
                isLogin ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              Sign In Account
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setErrors({}); }}
              className={`flex-1 py-1.5 text-center text-xs font-extrabold font-sans rounded-lg transition-all outline-none ${
                !isLogin ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              Register Portal
            </button>
          </div>

          {/* Quick seeded login helpers - Moved prominently for extreme speed-of-access */}
          <div className="bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl space-y-3 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-widest block flex items-center gap-1.5 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Lightning One-Click Access (Speed-Demo)</span>
              </span>
              <span className="text-[9px] font-mono text-slate-500">Instance sandbox portal</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('logistics@bbrew.co.bw', 'corporate_shipper')}
                className="p-2.5 border border-slate-800/80 rounded-xl bg-slate-900/50 hover:bg-slate-950 text-slate-300 flex items-center justify-between outline-none cursor-pointer duration-200 transition-all group hover:border-[#0abab5]/30"
              >
                <div>
                  <span className="text-[10px] font-black block leading-none group-hover:text-amber-500 transition-colors">Botswana Breweries</span>
                  <span className="text-[9px] text-slate-400 font-mono mt-1 leading-none block">Corporate Shipper</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('kabo@freight.co.bw', 'owner_driver')}
                className="p-2.5 border border-slate-800/80 rounded-xl bg-slate-900/50 hover:bg-slate-950 text-slate-300 flex items-center justify-between outline-none cursor-pointer duration-200 transition-all group hover:border-[#0abab5]/30"
              >
                <div>
                  <span className="text-[10px] font-black block leading-none group-hover:text-amber-400 transition-colors">Kabo Letsholathebe</span>
                  <span className="text-[9px] text-slate-400 font-mono mt-1 leading-none block">Owner Driver</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>

          {/* Decorative divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800/50"></div>
            <span className="flex-shrink mx-3 text-[9px] text-slate-500 font-mono uppercase tracking-widest">Or authenticate securely</span>
            <div className="flex-grow border-t border-slate-800/50"></div>
          </div>

          {/* Form container */}
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            
            {/* Input Email */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Cargo Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.co.bw"
                  className={`w-full bg-slate-950 text-slate-100 text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl border outline-none placeholder-slate-600 transition-all focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 ${
                    errors.email ? 'border-red-500/60 focus:border-red-500' : 'border-slate-800'
                  }`}
                />
              </div>
              {errors.email && (
                <span className="text-[10px] text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.email}
                </span>
              )}
            </div>

            {/* Input Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  Access Password
                </label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[10px] text-amber-400 hover:text-amber-300 transition-all outline-none"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full bg-slate-950 text-slate-100 text-xs sm:text-sm pl-10 pr-10 py-3 rounded-xl border outline-none placeholder-slate-600 transition-all focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 ${
                    errors.password ? 'border-red-500/60 focus:border-red-500' : 'border-slate-800'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <span className="text-[10px] text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.password}
                </span>
              )}

              {/* Password Strength display for signups */}
              {!isLogin && password.length > 0 && (
                <div className="space-y-1.5 pt-1.5">
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest">Strength Indicators:</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${strength.color}`}>
                      {strength.label}
                    </span>
                  </div>
                  {/* Miniature progress segments */}
                  <div className="grid grid-cols-5 gap-1.5 h-1">
                    {[1, 2, 3, 4, 5].map((idx) => {
                      const isActive = passedCount >= idx;
                      return (
                        <div
                          key={idx}
                          className={`rounded-full h-full transition-all duration-300 ${
                            isActive
                              ? passedCount <= 2
                                ? 'bg-red-500'
                                : passedCount <= 4
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                              : 'bg-slate-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                  {/* Detailed Requirements checklist */}
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-1 text-[9px] text-slate-500 font-mono">
                    <span className={`flex items-center gap-1 ${metrics.length ? 'text-emerald-450' : ''}`}>
                      {metrics.length ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-red-550" />}
                      <span>8+ characters</span>
                    </span>
                    <span className={`flex items-center gap-1 ${metrics.hasUpper ? 'text-emerald-450' : ''}`}>
                      {metrics.hasUpper ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-red-550" />}
                      <span>Uppercase character</span>
                    </span>
                    <span className={`flex items-center gap-1 ${metrics.hasLower ? 'text-emerald-450' : ''}`}>
                      {metrics.hasLower ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-red-550" />}
                      <span>Lowercase character</span>
                    </span>
                    <span className={`flex items-center gap-1 ${metrics.hasNumber ? 'text-emerald-450' : ''}`}>
                      {metrics.hasNumber ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-red-550" />}
                      <span>Numbers trigger</span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Sign Up Role Choices */}
            {!isLogin && (
              <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  Registration Category
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSignUpRole('individual_shipper')}
                    className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all outline-none ${
                      signUpRole === 'individual_shipper'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/25'
                    }`}
                  >
                    <span className="text-xs font-bold font-sans text-slate-200">Cargo Shipper</span>
                    <span className="text-[9px] text-slate-400 mt-1 leading-normal">Requires commercial credentials</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('corporate_shipper')}
                    className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all outline-none ${
                      signUpRole === 'corporate_shipper'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/25'
                    }`}
                  >
                    <span className="text-xs font-bold font-sans text-slate-200">Corporate Shipper</span>
                    <span className="text-[9px] text-slate-400 mt-1 leading-normal">Registered company account</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('owner_driver')}
                    className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all outline-none ${
                      signUpRole === 'owner_driver'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/25'
                    }`}
                  >
                    <span className="text-xs font-bold font-sans text-slate-200">Owner Driver / Fleet</span>
                    <span className="text-[9px] text-slate-400 mt-1 leading-normal">Requires DRTS certification</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('fleet_manager')}
                    className={`p-3 text-left border rounded-xl flex flex-col justify-between transition-all outline-none ${
                      signUpRole === 'fleet_manager'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/25'
                    }`}
                  >
                    <span className="text-xs font-bold font-sans text-slate-200">Fleet Manager</span>
                    <span className="text-[9px] text-slate-400 mt-1 leading-normal">Manage carrier assets and teams</span>
                  </button>
                </div>
              </div>
            )}

            {/* Remember Me Option */}
            <div className="flex items-center space-x-2 pt-1 font-sans">
              <input
                type="checkbox"
                id="remember_me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-0 w-3.5 h-3.5 outline-none cursor-pointer"
              />
              <label htmlFor="remember_me" className="text-[11px] text-slate-450 cursor-pointer select-none">
                Remember my cargo credentials
              </label>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 sm:py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-500/15 cursor-pointer transition-all duration-300 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Contacting Secure Gateway...</span>
                </>
              ) : (
                <>
                  <span>{isLogin ? 'Sign In Cargo Panel' : 'Establish Certified Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Google Sign In option */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full py-2.5 sm:py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-slate-100 font-extrabold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 duration-300 cursor-pointer outline-none shadow-md"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.315 1.886-2.122 5.515-6.887 5.515-4.1 0-7.443-3.39-7.443-7.57s3.343-7.57 7.443-7.57c2.33 0 3.89.965 4.78 1.825l3.235-3.11c-2.073-1.933-4.961-3.11-8.015-3.11C5.503 12 0 17.373 0 24c0 6.627 5.503 12 12.24 12 7.033 0 11.711-4.943 11.711-11.914 0-.802-.086-1.414-.19-1.801H12.24z"/>
              </svg>
              <span>Connect Google Workspace</span>
            </button>
          </div>



        </div>
      </div>

      {/* Forgot password custom inline modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 text-left relative shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => { setShowForgotModal(false); setForgotSent(false); }}
              className="absolute right-3.5 top-3.5 text-slate-550 hover:text-slate-200 outline-none"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <div className="space-y-4">
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">Password Restoration</h3>
                <p className="text-[11px] text-slate-400 leading-normal mt-1">We will send an encrypted authentication recovery token to certified SADC logistics managers.</p>
              </div>

              {forgotSent ? (
                <div className="bg-emerald-500/10 text-emerald-400 text-xs p-3.5 rounded-xl border border-emerald-500/20 flex gap-2">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <p className="leading-tight">A secured reset token link was dispatched successfully to our network. Verification active.</p>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-3.5 text-left">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    required
                    className="w-full bg-slate-950 border border-slate-800 px-3.5 py-2.5 rounded-xl text-xs text-slate-200 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20"
                  />
                  {forgotError && (
                    <div className="text-[10px] text-red-500 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{forgotError}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer outline-none disabled:opacity-50"
                  >
                    {isLoading ? 'Transmitting...' : 'Transmit Restore Token'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
