import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  { icon: '📅', title: 'Daily, Weekly & Monthly Tracking', desc: 'Visualise your habits across any time horizon. Check off today, review your week, or survey an entire month at a glance.' },
  { icon: '🔥', title: 'Streak Counter', desc: 'Stay motivated with live streak counts. Watch consecutive days stack up and protect your longest run.' },
  { icon: '📊', title: 'Rich Analytics', desc: 'Heatmaps, category breakdowns, completion rates, and weekly charts reveal exactly where you shine—and where to focus.' },
  { icon: '📍', title: 'Timeline View', desc: 'Scroll back through every habit completion in chronological order. Add notes to capture context.' },
  { icon: '🎨', title: 'Beautiful Customisation', desc: 'Choose from 50+ icons and 17 colours. Group habits into categories. Your tracker, your aesthetic.' },
  { icon: '⚡', title: 'Habit Templates', desc: 'Kickstart a new routine instantly with 16 expert-designed templates spanning fitness, mindfulness, learning, and more.' },
];

const testimonials = [
  { name: 'Priya S.', role: 'Product Designer', text: 'The best habit tracker I\'ve used. The calendar view finally helped me visualise my consistency in a way that actually motivates me.', avatar: '👩‍💼' },
  { name: 'James L.', role: 'Software Engineer', text: 'Clean, fast, and feature-rich. The analytics page is exactly what I needed to understand my patterns.', avatar: '👨‍💻' },
  { name: 'Anika R.', role: 'Wellness Coach', text: 'I recommend Drak to all my clients. The templates are spot-on and the streaks genuinely drive accountability.', avatar: '🧘‍♀️' },
];

const stats = [
  { value: '16+', label: 'Habit Templates' },
  { value: '365', label: 'Days Trackable' },
  { value: '5', label: 'View Modes' },
  { value: '∞', label: 'Streaks Possible' },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-950 text-white overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 bg-surface-950/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-base shadow-glow">🔥</div>
          <span className="text-lg font-bold tracking-tight">Drak</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-5">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 md:px-12 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-brand-600/10 rounded-full blur-[120px]" />
          <div className="absolute top-40 left-1/4 w-[300px] h-[300px] bg-cyan-500/8 rounded-full blur-[80px]" />
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-2 bg-brand-600/15 border border-brand-600/30 text-brand-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            ✨ Build habits that last
          </span>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-6">
            Your habits.{' '}
            <span className="text-gradient">Your story.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Drak is a beautiful, powerful habit tracker that helps you build consistency through daily check-ins, streak protection, and insightful analytics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5 shadow-glow">
              Start Tracking Free →
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
              Sign in with demo account
            </Link>
          </div>
        </motion.div>

        {/* Hero mockup */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="relative mt-16 max-w-5xl mx-auto"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface-950 z-10 pointer-events-none" style={{ top: '60%' }} />
          <div className="bg-surface-900 border border-surface-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-surface-800 bg-surface-900">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
              <span className="ml-3 text-xs text-slate-600">drak.app/dashboard</span>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: '💪', name: 'Daily Exercise', color: '#EF4444', streak: 12 },
                { icon: '🧘', name: 'Meditation', color: '#7C3AED', streak: 7 },
                { icon: '📚', name: 'Read 30 mins', color: '#3B82F6', streak: 21 },
                { icon: '💧', name: 'Drink Water', color: '#06B6D4', streak: 5 },
                { icon: '✏️', name: 'Journal', color: '#F59E0B', streak: 9 },
                { icon: '🎯', name: 'Deep Work', color: '#F97316', streak: 3 },
              ].map((h, i) => (
                <div key={i} className="flex items-center gap-3 bg-surface-800 p-3 rounded-xl">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ backgroundColor: h.color + '25' }}>{h.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{h.name}</p>
                    <p className="text-xs text-orange-400 font-semibold">🔥{h.streak} day streak</p>
                  </div>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ backgroundColor: h.color }}>✓</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 md:px-12 border-y border-surface-800">
        <motion.div
          variants={container} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8"
        >
          {stats.map((s) => (
            <motion.div key={s.label} variants={item} className="text-center">
              <p className="text-4xl font-black text-gradient mb-1">{s.value}</p>
              <p className="text-slate-500 text-sm">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4">Everything you need to <span className="text-gradient">build better habits</span></h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Every feature designed around one goal: helping you show up consistently.</p>
          </motion.div>

          <motion.div
            variants={container} initial="hidden" whileInView="show" viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map((f) => (
              <motion.div key={f.title} variants={item} className="card-hover p-6 group">
                <div className="w-12 h-12 rounded-2xl bg-brand-600/15 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-200">
                  {f.icon}
                </div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 md:px-12 bg-surface-900/30">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-3">Loved by habit builders</h2>
            <p className="text-slate-400">Join thousands building routines that stick.</p>
          </motion.div>
          <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={item} className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-surface-800 flex items-center justify-center text-xl">{t.avatar}</div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => <span key={i} className="text-yellow-400 text-sm">★</span>)}
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">"{t.text}"</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-6 text-center">
        <div className="relative max-w-3xl mx-auto">
          <div className="absolute inset-0 bg-brand-600/10 rounded-3xl blur-2xl -z-10" />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="card p-12 border-brand-600/20">
            <div className="text-5xl mb-5 animate-float">🔥</div>
            <h2 className="text-4xl font-black mb-4">Ready to build your first streak?</h2>
            <p className="text-slate-400 mb-8 text-lg">It takes 2 minutes to set up and a lifetime to benefit from.</p>
            <Link to="/register" className="btn-primary text-base px-10 py-3.5 shadow-glow inline-block">
              Start for Free → No credit card needed
            </Link>
            <p className="text-slate-600 text-sm mt-4">Or try the demo: <code className="text-brand-400">demo@drak.app</code> / <code className="text-brand-400">demo1234</code></p>
          </motion.div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-surface-800 text-center text-slate-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-base">🔥</span>
          <span className="font-semibold text-slate-500">Drak</span>
        </div>
        <p>© {new Date().getFullYear()} Drak Habit Tracker. Built with ❤️ for consistency.</p>
      </footer>
    </div>
  );
}
