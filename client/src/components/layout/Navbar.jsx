import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationsContext';
import { Menu, X, Bell, User, LogOut, Settings, Award, Compass, ShieldAlert, BookOpen, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) => `
    relative py-2 px-1 text-sm font-medium transition-colors duration-200
    ${isActive(path) ? 'text-brand-primary font-semibold' : 'text-brand-dark hover:text-brand-primary'}
  `;

  return (
    <nav className="sticky top-0 z-50 bg-brand-bg/70 backdrop-blur-md border-b border-brand-accent/40 shadow-[0_6px_30px_-18px_rgba(201,106,40,0.25)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="p-2 bg-brand-primary rounded-xl text-brand-white">
                <Award size={22} />
              </span>
              <span className="font-serif text-2xl font-bold tracking-tight text-brand-dark">
                Kartavya<span className="text-brand-primary">Mithra</span>
              </span>
            </Link>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex space-x-8 items-center">
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/communities" className={linkClass('/communities')}>Communities</Link>
            <Link to="/activities" className={linkClass('/activities')}>Activities</Link>
            <Link to="/impact" className={linkClass('/impact')}>Impact</Link>
            {/* Spec-required static links (routes may be handled elsewhere in the app) */}
            <Link to="/about" className={linkClass('/about')}>About</Link>
          

          </div>

          {/* Desktop Right Panel */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button 
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setProfileDropdownOpen(false);
                    }}
                    className="p-2 text-brand-dark hover:text-brand-primary rounded-full hover:bg-brand-accent/40 transition-colors"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-brand-white bg-brand-primary rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notifDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-80 bg-brand-white rounded-xl shadow-lg border border-brand-accent overflow-hidden"
                      >
                        <div className="p-3 bg-brand-accent/30 border-b border-brand-accent flex justify-between items-center">
                          <span className="font-semibold text-sm">Notifications</span>
                          {unreadCount > 0 && (
                            <button 
                              onClick={markAllRead}
                              className="text-xs text-brand-primary hover:underline font-medium"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-4 text-center text-sm text-brand-dark/50">
                              No new notifications
                            </div>
                          ) : (
                            notifications.map(notif => (
                              <div 
                                key={notif.id} 
                                onClick={() => {
                                  markRead(notif.id);
                                  setNotifDropdownOpen(false);
                                }}
                                className={`p-3 border-b border-brand-accent/30 cursor-pointer transition-colors hover:bg-brand-bg flex flex-col ${!notif.read ? 'bg-brand-accent/20' : ''}`}
                              >
                                <span className="font-semibold text-xs text-brand-primary">{notif.title}</span>
                                <span className="text-xs text-brand-dark/80 mt-0.5">{notif.message}</span>
                                <span className="text-[10px] text-brand-dark/40 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile Settings Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(!profileDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-brand-accent/40 transition-all border border-brand-accent"
                  >
                    <img 
                      src={user.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user.name}`} 
                      alt={user.name} 
                      className="w-8 h-8 rounded-full object-cover" 
                    />
                    <span className="text-sm font-semibold pr-2">{user.name.split(' ')[0]}</span>
                  </button>

                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-48 bg-brand-white rounded-xl shadow-lg border border-brand-accent overflow-hidden py-1"
                      >
                        <div className="px-4 py-2 border-b border-brand-accent/40">
                          <span className="block text-xs text-brand-dark/50">Signed in as</span>
                          <span className="block text-sm font-bold truncate text-brand-dark">{user.email}</span>
                          <span className="inline-block mt-1 bg-brand-primary/10 text-brand-primary text-[10px] font-semibold px-2 py-0.5 rounded-full">{user.role}</span>
                        </div>
                        <Link 
                          to="/profile" 
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-brand-dark hover:bg-brand-bg transition-colors"
                        >
                          <User size={16} /> Profile
                        </Link>
                        <Link 
                          to="/dashboard" 
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-brand-dark hover:bg-brand-bg transition-colors"
                        >
                          <Compass size={16} /> Dashboard
                        </Link>
                        <hr className="border-brand-accent/40" />
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-brand-primary hover:bg-brand-primary/10 transition-colors text-left"
                        >
                          <LogOut size={16} /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Link 
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold border border-brand-primary text-brand-primary rounded-xl hover:bg-brand-primary/5 transition-all"
                >
                  Login
                </Link>
                <Link 
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold bg-brand-primary text-brand-white rounded-xl hover:bg-brand-primary/90 transition-all shadow-sm shadow-brand-primary/20"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-brand-dark rounded-lg hover:bg-brand-accent/40 transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-brand-white border-b border-brand-accent overflow-hidden"
          >
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3 flex flex-col">
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${isActive('/') ? 'bg-brand-accent/40 text-brand-primary' : 'text-brand-dark'}`}
              >
                Home
              </Link>
              <Link 
                to="/communities" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${isActive('/communities') ? 'bg-brand-accent/40 text-brand-primary' : 'text-brand-dark'}`}
              >
                Communities
              </Link>
              <Link 
                to="/activities" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${isActive('/activities') ? 'bg-brand-accent/40 text-brand-primary' : 'text-brand-dark'}`}
              >
                Activities
              </Link>
              <Link 
                to="/impact" 
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${isActive('/impact') ? 'bg-brand-accent/40 text-brand-primary' : 'text-brand-dark'}`}
              >
                Impact
              </Link>
              {isAuthenticated && (
                <Link 
                  to="/dashboard" 
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-lg text-base font-medium ${isActive('/dashboard') ? 'bg-brand-accent/40 text-brand-primary' : 'text-brand-dark'}`}
                >
                  Dashboard
                </Link>
              )}

                {/* Mobile Auth options */}
              <hr className="border-brand-accent/50 my-2" />
              {isAuthenticated ? (

                <div className="flex flex-col gap-2 p-2 bg-brand-bg rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <img 
                      src={user.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user.name}`} 
                      alt={user.name} 
                      className="w-10 h-10 rounded-full object-cover" 
                    />
                    <div>
                      <span className="block font-bold text-sm text-brand-dark">{user.name}</span>
                      <span className="block text-xs text-brand-dark/50">{user.email}</span>
                    </div>
                  </div>
                  <Link 
                    to="/profile" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-brand-dark hover:text-brand-primary py-1"
                  >
                    View Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-semibold text-brand-primary py-1 text-left flex items-center gap-1"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 p-2">
                  <Link 
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-4 py-2 font-semibold border border-brand-primary text-brand-primary rounded-xl"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-4 py-2 font-semibold bg-brand-primary text-brand-white rounded-xl"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
