import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { Menu, X, Bell, User, LogOut, Award, Compass } from 'lucide-react';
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

  const linkClass = (path) =>
    `relative py-2 px-1 text-sm font-medium transition-colors duration-200 ${
      isActive(path) ? 'text-[#C96A28] font-semibold' : 'text-[#2C2A27] hover:text-[#C96A28]'
    }`;

  const logoBadgeStyle = {
    backgroundColor: '#C96A28',
  };

  return (
    <nav
      className="sticky top-0 z-50 border-b border-[rgba(201,106,40,0.25)]"
      style={{ backgroundColor: '#FAF7F2', boxShadow: '0 6px 30px -18px rgba(201,106,40,0.25)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span
                className="p-2 rounded-xl text-white inline-flex items-center justify-center"
                style={logoBadgeStyle}
              >
                <Award size={26} />
              </span>
              <span className="font-serif text-3xl font-bold tracking-tight text-[#2C2A27]">
                Kartavya
                <span className="text-[#C96A28]">Mithra</span>
              </span>
            </Link>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/communities" className={linkClass('/communities')}>Communities</Link>
            <Link to="/activities" className={linkClass('/activities')}>Activities</Link>
            <Link to="/impact" className={linkClass('/impact')}>Impact</Link>
          </div>


          {/* Desktop right side */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setProfileDropdownOpen(false);
                    }}
                    className="p-2 rounded-full hover:bg-[rgba(201,106,40,0.12)] transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white rounded-full"
                        style={{ backgroundColor: '#C96A28' }}>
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
                        className="absolute right-0 mt-2 w-80 bg-white/95 backdrop-blur rounded-xl shadow-lg border border-[rgba(201,106,40,0.25)] overflow-hidden"
                      >
                        <div className="p-3 bg-[rgba(201,106,40,0.08)] border-b border-[rgba(201,106,40,0.25)] flex justify-between items-center">
                          <span className="font-semibold text-sm">Notifications</span>
                          {unreadCount > 0 && (
                            <button
                              onClick={markAllRead}
                              className="text-xs text-[#C96A28] hover:underline font-medium"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-4 text-center text-sm text-[#2C2A27]/60">
                              No new notifications
                            </div>
                          ) : (
                            notifications.map((notif) => (
                              <div
                                key={notif.id}
                                onClick={() => {
                                  markRead(notif.id);
                                  setNotifDropdownOpen(false);
                                }}
                                className={`p-3 border-b border-[rgba(201,106,40,0.25)] cursor-pointer transition-colors hover:bg-[rgba(250,247,242,1)] flex flex-col ${
                                  !notif.read ? 'bg-[rgba(201,106,40,0.12)]' : ''
                                }`}
                              >
                                <span className="font-semibold text-xs text-[#C96A28]">{notif.title}</span>
                                <span className="text-xs text-[#2C2A27]/80 mt-0.5">{notif.message}</span>
                                <span className="text-[10px] text-[#2C2A27]/40 mt-1">
                                  {new Date(notif.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(!profileDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[rgba(201,106,40,0.12)] transition-all border border-[rgba(201,106,40,0.25)]"
                  >
                    <img
                      src={
                        user.avatar ||
                        `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user.name}`
                      }
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-sm font-semibold pr-2 text-[#2C2A27]">
                      {user.name.split(' ')[0]}
                    </span>
                  </button>

                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur rounded-xl shadow-lg border border-[rgba(201,106,40,0.25)] overflow-hidden py-1"
                      >
                        <div className="px-4 py-2 border-b border-[rgba(201,106,40,0.25)]">
                          <span className="block text-xs text-[#2C2A27]/60">Signed in as</span>
                          <span className="block text-sm font-bold truncate text-[#2C2A27]">{user.email}</span>
                          <span
                            className="inline-block mt-1 text-[#C96A28] text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: 'rgba(201,106,40,0.10)' }}
                          >
                            {user.role}
                          </span>
                        </div>

                        <Link
                          to="/profile"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-[#2C2A27] hover:bg-[rgba(250,247,242,1)] transition-colors"
                        >
                          <User size={16} /> Profile
                        </Link>

                        <Link
                          to="/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-[#2C2A27] hover:bg-[rgba(250,247,242,1)] transition-colors"
                        >
                          <Compass size={16} /> Dashboard
                        </Link>

                        <hr className="border-[rgba(201,106,40,0.25)]" />

                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-[#C96A28] hover:bg-[rgba(201,106,40,0.10)] transition-colors text-left"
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
                  className="px-4 py-2 text-sm font-semibold border border-[#C96A28] text-[#C96A28] rounded-xl hover:bg-[#C96A28]/5 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold bg-[#C96A28] text-white rounded-xl hover:bg-[#C96A28]/90 transition-all shadow-sm shadow-[#C96A28]/20"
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
              className="p-2 rounded-lg hover:bg-[rgba(201,106,40,0.12)] transition-colors"
              aria-label="Toggle menu"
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
            className="md:hidden bg-[#FAF7F2] border-b border-[rgba(201,106,40,0.25)] overflow-hidden"
          >
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3 flex flex-col">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${
                  isActive('/') ? 'bg-[rgba(201,106,40,0.12)] text-[#C96A28]' : 'text-[#2C2A27]'
                }`}
              >
                Home
              </Link>
              <Link
                to="/communities"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${
                  isActive('/communities') ? 'bg-[rgba(201,106,40,0.12)] text-[#C96A28]' : 'text-[#2C2A27]'
                }`}
              >
                Communities
              </Link>
              <Link
                to="/activities"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${
                  isActive('/activities') ? 'bg-[rgba(201,106,40,0.12)] text-[#C96A28]' : 'text-[#2C2A27]'
                }`}
              >
                Activities
              </Link>
              <Link
                to="/impact"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-base font-medium ${
                  isActive('/impact') ? 'bg-[rgba(201,106,40,0.12)] text-[#C96A28]' : 'text-[#2C2A27]'
                }`}
              >
                Impact
              </Link>
              {isAuthenticated && (

                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-lg text-base font-medium ${
                    isActive('/dashboard')
                      ? 'bg-[rgba(201,106,40,0.12)] text-[#C96A28]'
                      : 'text-[#2C2A27]'
                  }`}
                >
                  Dashboard
                </Link>
              )}

              {/* Mobile Auth options */}
              <hr className="border-[rgba(201,106,40,0.35)] my-2" />

              {isAuthenticated ? (
                <div className="flex flex-col gap-2 p-2 bg-[rgba(201,106,40,0.05)] rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={
                        user.avatar ||
                        `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${user.name}`
                      }
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <span className="block font-bold text-sm text-[#2C2A27]">{user.name}</span>
                      <span className="block text-xs text-[#2C2A27]/60">{user.email}</span>
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-[#2C2A27] hover:text-[#C96A28] py-1"
                  >
                    View Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-sm font-semibold text-[#C96A28] py-1 text-left flex items-center gap-1"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 p-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-4 py-2 font-semibold border border-[#C96A28] text-[#C96A28] rounded-xl"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-4 py-2 font-semibold bg-[#C96A28] text-white rounded-xl"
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

