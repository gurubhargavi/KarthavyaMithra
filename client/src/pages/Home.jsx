import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  Users, Heart, Sparkles, TrendingUp, Award, Leaf, BookOpen, 
  Lightbulb, ShieldCheck, MapPin, CheckCircle, ArrowRight 
} from 'lucide-react';

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  const statistics = [
    { value: "500+", label: "Volunteers", desc: "Active changemakers", icon: Users },
    { value: "100+", label: "Events", desc: "Successfully organized", icon: Sparkles },
    { value: "25+", label: "NGOs", desc: "Partnered organizations", icon: Heart },
    { value: "5000+", label: "Service Hours", desc: "Direct social impact", icon: TrendingUp }
  ];

  const features = [
    { title: "Community Building", desc: "Create and join localized impact hubs centered around common interests.", icon: Users },
    { title: "Volunteer Opportunities", desc: "Find tree plantation drives, clean-ups, teaching slots, and blood donation campaigns.", icon: Heart },
    { title: "Youth Collaboration", desc: "Work together in learning circles, study cohorts, and awareness squads.", icon: Sparkles },
    { title: "Impact Tracking", desc: "Visualize your service metrics, trees planted, and tutoring hours logged with analytics.", icon: TrendingUp },
    { title: "Leadership Development", desc: "Take charge of local programs, moderate communities, and grow your management skills.", icon: Award },
    { title: "Skill-Based Volunteering", desc: "Contribute professional skills like web development, graphic design, and marketing to NGOs.", icon: Lightbulb },
    { title: "Mentorship Programs", desc: "Get guided by experienced community builders and industry professional mentors.", icon: BookOpen },
    { title: "Social Innovation Challenges", desc: "Pitch solutions to local infrastructure, environmental, and educational challenges.", icon: Leaf }
  ];

  const roadmap = [
    { phase: "Phase 1: Spark", details: "Core platform rollout, localized youth onboarding, and initial NGO registrations." },
    { phase: "Phase 2: Empower", details: "Launch of gamification badges, automated leaderboard challenges, and verified volunteer certificate exports." },
    { phase: "Phase 3: Scale", details: "AI-driven activity matchmaking, regional offline summits, and corporate CSR collaborations." }
  ];

  return (
    <div className="relative overflow-x-hidden pt-2">
      
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        
        {/* Left Side */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
        <div
  className="
    inline-flex items-center gap-2
    px-5 py-2
    rounded-full
    bg-[#FDF9F5]
    border border-[#D8D3CC]
    shadow-[0_6px_18px_rgba(0,0,0,0.08)]
  "
>
  <Sparkles
    size={16}
    className="text-[#C96A28] drop-shadow-[0_1px_2px_rgba(201,106,40,0.25)]"
  />

  <span className="text-[#4A4A4A] text-[13px] font-medium">
    Transforming free time into social value
  </span>
</div>

          
          
          <h4 className="text-lg md:text-xl font-bold font-serif text-brand-dark">
            Hello, {isAuthenticated ? user.name : 'Changemaker'} 👋

          </h4>
      <h1 className="text-4xl md:text-6xl font-bold font-serif leading-[1.1] text-brand-dark">
            Transforming Free Time<br />
Into <span className="text-[#C96A28] italic">Meaningful</span><br />
            Social Impact

          </h1>
            <p className="text-base md:text-lg text-brand-dark/70 font-normal leading-relaxed max-w-xl">
            A volunteer and community-driven platform connecting youth through real-world activities where social contribution meets collaboration, leadership, and personal growth.
          </p>

              <div className="flex flex-wrap gap-4 pt-2">
            <Link 
              to="/communities"
              className="px-6 py-3 font-semibold bg-[#C96A28] text-white rounded-xl hover:bg-[#C96A28]/90 hover:shadow-lg hover:shadow-[#C96A28]/10 transition-all flex items-center gap-2 group"
            >
              <span className="text-white">Join Community</span> <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/activities"
              className="px-6 py-3 font-semibold border border-brand-secondary/40 text-brand-secondary rounded-xl hover:bg-brand-accentCream transition-all"
            >
              Explore Activities
            </Link>
          </div>
        </motion.div>

        {/* Right Side (Organic Split Image Layout) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative flex justify-center items-center gap-6"
        >
          {/* Decorative background shape */}
          <div className="absolute inset-0 bg-brand-accentCream opacity-40 blur-3xl -z-10 rounded-full scale-75"></div>
          
          {/* Image 1: Students Collaborating (Organic Blob Shape) */}
          <div className="w-[48%] relative animate-float shadow-xl rounded-full overflow-hidden border-4 border-brand-accentCream">
            <img 
              src="/assets/students_collaborating.png" 
              alt="Students Collaborating" 
              className="w-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500" 
            />
          </div>

          {/* Image 2: Volunteers Helping (Organic Rounded shape) */}
          <div className="w-[48%] relative shadow-xl rounded-[40px] overflow-hidden border-4 border-brand-accentCream mt-12 hover:translate-y-[-5px] transition-transform duration-300">
            <img 
              src="/assets/volunteers_helping.png" 
              alt="Volunteers Helping" 
              className="w-full object-cover aspect-[4/5] scale-105 hover:scale-110 transition-transform duration-500" 
            />
          </div>
        </motion.div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="bg-brand-accentCream py-12 border-y border-brand-accent/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Our Collective Footprint</h2>
            <p className="text-brand-dark/60 mt-2">Connecting local volunteer capacity with vetted social organizations.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {statistics.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  key={i} 
                  className="premium-card p-6 flex flex-col items-center text-center relative overflow-hidden group"
                >
                  <div className="p-3 bg-brand-accent/40 rounded-xl text-brand-primary mb-4 group-hover:scale-110 transition-transform">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-bold text-brand-dark font-sans leading-none">{stat.value}</h3>
                  <span className="font-semibold text-brand-dark/80 mt-2 text-sm md:text-base">{stat.label}</span>
                  <span className="text-xs text-brand-dark/50 mt-1">{stat.desc}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-brand-dark">Built for Real-World Impact</h2>
          <p className="text-brand-dark/60 mt-2">Powerful tools designed for students, community builders, and NGOs.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                key={i}
                className="premium-card p-6 flex flex-col group hover:border-brand-primary/40"
              >
                <div className="p-3 bg-brand-accent/30 rounded-xl text-brand-primary w-fit mb-4 group-hover:bg-brand-primary group-hover:text-brand-white transition-all duration-300">
                  <Icon size={20} />
                </div>
                <h3 className="font-serif text-xl font-bold text-brand-dark group-hover:text-brand-primary transition-colors">{feat.title}</h3>
                <p className="text-brand-dark/70 text-sm mt-2 leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ABOUT / MISSION / ROADMAP SECTION */}
      <section className="bg-brand-white py-20 border-t border-brand-accent/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Mission & Vision */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-serif font-bold text-brand-dark border-b-2 border-brand-primary w-fit pb-2 mb-4">Our Mission</h2>
              <p className="text-brand-dark/80 leading-relaxed text-base">
                To build an active youth ecosystem where constructive volunteering, educational mentoring, and environmental restoration are integrated into daily habits, shifting unproductive screen usage towards purposeful physical community engagement.
              </p>
            </div>
            
            <div>
              <h2 className="text-3xl font-serif font-bold text-brand-dark border-b-2 border-brand-primary w-fit pb-2 mb-4">Our Vision</h2>
              <p className="text-brand-dark/80 leading-relaxed text-base">
                We envision a future where every neighborhood hosts self-organizing community circles, where local charities are backed by instant student volunteer squads, and youth cultivate high-impact leadership capabilities through action.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold text-brand-dark mb-4">How KartavyaMithra Works</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40">
                  <div className="text-brand-primary font-bold font-serif text-xl mb-1">01. Connect</div>
                  <p className="text-xs text-brand-dark/70">Join localized community groups focusing on environment, education, or tech.</p>
                </div>
                <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40">
                  <div className="text-brand-primary font-bold font-serif text-xl mb-1">02. Contribute</div>
                  <p className="text-xs text-brand-dark/70">Participate in cleanups, teaching slots, or help NGOs digitize workflows.</p>
                </div>
                <div className="p-4 bg-brand-bg rounded-xl border border-brand-accent/40">
                  <div className="text-brand-primary font-bold font-serif text-xl mb-1">03. Grow</div>
                  <p className="text-xs text-brand-dark/70">Earn impact score points, level up badges, and update your public resume.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Roadmap & Testimonials */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-serif font-bold text-brand-dark border-b-2 border-brand-primary w-fit pb-2 mb-6">Future Roadmap</h2>
              <div className="space-y-4">
                {roadmap.map((item, index) => (
                  <div key={index} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-brand-dark text-base">{item.phase}</h4>
                      <p className="text-brand-dark/60 text-xs mt-0.5 leading-relaxed">{item.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-brand-accent/20 rounded-2xl border border-brand-accent/60 relative">
              <span className="absolute top-2 right-4 text-5xl font-serif text-brand-primary/20">“</span>
              <h4 className="font-serif font-bold text-lg text-brand-dark italic mb-2">Empowering Local Neighborhoods</h4>
              <p className="text-brand-dark/70 text-sm leading-relaxed mb-4">
                "KartavyaMithra completely transformed how our student union volunteers. Instead of organizing messy sheets, we host activities, track hours, and our members get clean verified resume badges."
              </p>
              <div className="flex items-center gap-3">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80" 
                  alt="Sneha Nair" 
                  className="w-10 h-10 rounded-full object-cover" 
                />
                <div>
                  <span className="block font-bold text-xs text-brand-dark">Sneha Nair</span>
                  <span className="block text-[10px] text-brand-dark/50">President, Youth Social Club</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#111111] text-[#FFFFFF] pt-[76px] pb-[76px] border-t border-[#111111]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          <div className="space-y-4">
            <span className="font-serif text-2xl font-bold tracking-tight text-white">
              Kartavya<span className="text-[#C96A28]">Mithra</span>
            </span>
            <p className="text-[#CFCFCF] text-xs leading-relaxed max-w-xs">
              A premium youth impact network making civic service and NGO support highly accessible, collaborative, and gamified.
            </p>
            <div className="flex gap-3 text-[#BDBDBD]">
              <a href="#" className="hover:text-brand-primary transition-colors text-xs">GitHub</a>
              <span className="text-white/20">|</span>
              <a href="#" className="hover:text-brand-primary transition-colors text-xs">LinkedIn</a>
              <span className="text-white/20">|</span>
              <a href="#" className="hover:text-brand-primary transition-colors text-xs">Email</a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-white font-semibold mb-5 text-sm tracking-wider uppercase">Explore</h4>
            <ul className="space-y-3 text-xs text-[#BDBDBD]">
              <li><Link to="/communities" className="hover:text-brand-primary transition-colors">Communities</Link></li>
              <li><Link to="/activities" className="hover:text-brand-primary transition-colors">Activities</Link></li>
              <li><Link to="/impact" className="hover:text-brand-primary transition-colors">Impact & Ranks</Link></li>
              <li>{isAuthenticated && <Link to="/dashboard" className="hover:text-brand-primary transition-colors">User Dashboard</Link>}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-white font-semibold mb-5 text-sm tracking-wider uppercase">NGO Collaboration</h4>
            <ul className="space-y-3 text-xs text-[#BDBDBD]">
              <li><Link to="/register" className="hover:text-brand-primary transition-colors">Register as Partner NGO</Link></li>
              <li><a href="#" className="hover:text-brand-primary transition-colors">Event Hosting Guidelines</a></li>
              <li><a href="#" className="hover:text-brand-primary transition-colors">CSR Matching Portal</a></li>
              <li><a href="#" className="hover:text-brand-primary transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-white font-semibold mb-5 text-sm tracking-wider uppercase">Contact</h4>
            <ul className="space-y-3 text-xs text-[#CFCFCF]">
              <li className="flex items-center gap-2"><MapPin size={12} className="text-white" /> Bangalore, India</li>
              <li>support@kartavyamithra.org</li>
              <li>+91 90000 80000</li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-xs text-[#CFCFCF] gap-4">
          <span>&copy; {new Date().getFullYear()} KartavyaMithra. All rights reserved. Built for Social Upliftment.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-brand-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-brand-primary transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-brand-primary transition-colors">FAQs</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
