import React from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FileText, Scan, BarChart3, Shield, ArrowRight, CheckCircle2, 
  Sparkles, Zap, Cloud, Layers, Search, MessageSquare, Lock, MousePointer2
} from 'lucide-react';


const FloatingShape = ({ color, size, top, left, duration, delay, rotate = 0 }) => (
  <motion.div
    className={`absolute rounded-full blur-[120px] opacity-[0.15] ${color}`}
    style={{ width: size, height: size, top, left, zIndex: -1 }}
    animate={{
      x: [0, 100, 0],
      y: [0, 50, 0],
      scale: [1, 1.2, 1],
      rotate: [rotate, rotate + 180, rotate],
    }}
    transition={{
      duration,
      repeat: Infinity,
      ease: "easeInOut",
      delay
    }}
  />
);

const BackgroundAnimation = () => (
  <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-white">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.05),transparent_50%)]" />
    <FloatingShape color="bg-indigo-500" size="400px" top="10%" left="-10%" duration={15} delay={0} />
    <FloatingShape color="bg-purple-500" size="300px" top="50%" left="80%" duration={18} delay={2} />
    <FloatingShape color="bg-emerald-500" size="350px" top="80%" left="10%" duration={20} delay={5} />
  </div>
);


const Landing = () => {
  const features = [
    {
      icon: <Scan className="text-indigo-600" />,
      title: "AI Extraction",
      desc: "Automatically extract data from invoices using advanced OCR and Groq Cloud AI. No more manual entry."
    },
    {
      icon: <BarChart3 className="text-emerald-600" />,
      title: "Smart Analytics",
      desc: "Visualize your spending patterns with interactive charts and insights. Track where your money goes."
    },
    {
      icon: <Shield className="text-purple-600" />,
      title: "Secure Storage",
      desc: "Your financial data is encrypted and stored securely in the cloud. Access it from anywhere."
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Upload Invoice",
      desc: "Simply drop your PDF or image into the scanner. We support multiple formats."
    },
    {
      number: "02",
      title: "AI Analysis",
      desc: "Our AI identifies the vendor, date, amount, and items in seconds with high precision."
    },
    {
      number: "03",
      title: "Organize & Export",
      desc: "Verify the data, tag categories, and export to Excel, PDF, or your favorite accounting tool."
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden relative selection:bg-indigo-100 selection:text-indigo-900">
      <BackgroundAnimation />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <motion.div 
              whileHover={{ rotate: 180, scale: 1.1 }}
              className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/20"
            >SI</motion.div>
            <span className="text-xl font-black text-slate-900 tracking-tighter group-hover:text-indigo-600 transition-colors">Smart Invoice</span>
          </div>
          <div className="hidden md:flex items-center gap-10">
            <a href="#" className="text-xs font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-colors">Home</a>
            <a href="#features" className="text-xs font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-colors">Features</a>
            <a href="#how-it-works" className="text-xs font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-colors">Process</a>
            <Link to="/auth" className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-2xl shadow-slate-900/20 hover:bg-indigo-600 hover:scale-105 transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-48 pb-32 px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-3 bg-indigo-50 text-indigo-600 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] mb-8 border border-indigo-100 shadow-sm"
            >
              <Sparkles size={14} className="animate-pulse" /> The Next Gen of Billing
            </motion.div>
            <h1 className="text-7xl lg:text-8xl font-black text-slate-900 leading-[0.95] mb-8 tracking-tighter">
              AI Powered <br />
              <span className="relative inline-block">
                Invoicing.
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: "100%" }}
                  className="absolute bottom-4 left-0 h-4 bg-indigo-100 -z-10"
                />
              </span>
            </h1>
            <p className="text-xl text-slate-500 mb-12 max-w-lg leading-relaxed font-bold tracking-tight">
              Enterprise-grade AI for everyone. Scan, extract, and automate your entire financial workflow in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/auth" className="group flex items-center gap-3 bg-indigo-600 text-white px-12 py-6 rounded-[24px] font-black uppercase tracking-widest text-sm shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all hover:-translate-y-1">
                Start Free <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <div className="flex items-center gap-4 px-6 py-4 rounded-[24px] border border-slate-100 bg-white/50 backdrop-blur-sm shadow-sm">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-600">2.1k Active Users</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="absolute -inset-10 bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-rose-500/20 rounded-[60px] blur-[120px] -z-10 opacity-50" />
            <img 
              src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop" 
              className="rounded-[48px] shadow-[0_64px_128px_-32px_rgba(0,0,0,0.2)] border-8 border-white"
              alt="Dashboard"
            />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-40 relative">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-32">
            <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-6 italic">Built for the future.</h2>
            <div className="h-2 w-32 bg-indigo-600 mx-auto rounded-full" />
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {features.map((f, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group bg-white p-12 rounded-[56px] border border-slate-100 shadow-xl shadow-slate-200/20 hover:shadow-indigo-500/10 transition-all duration-500 h-full relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10 group-hover:bg-indigo-600 transition-colors duration-500" />
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  {React.cloneElement(f.icon, { size: 40, className: "group-hover:text-indigo-600 transition-colors" })}
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-6 tracking-tight italic">{f.title}</h3>
                <p className="text-slate-500 font-bold leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-32 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-8 leading-tight tracking-tight">Simple process, <br /> powerful results.</h2>
              <p className="text-lg text-slate-500 font-medium mb-12 max-w-md">Our workflow is designed to be as frictionless as possible.</p>
              
              <div className="space-y-10">
                {steps.map((step, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.2 }}
                    viewport={{ once: true }}
                    key={idx} 
                    className="flex gap-6 group"
                  >
                    <div className="text-3xl font-black text-indigo-100 group-hover:text-indigo-600 transition-colors">{step.number}</div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h4>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
            <div className="grid grid-cols-2 gap-6">
              {[
                { icon: <Zap />, label: "Accuracy", value: "99%", color: "bg-indigo-600", textColor: "text-white" },
                { icon: <Cloud />, label: "Sync", value: "Cloud", color: "bg-slate-50", textColor: "text-slate-900" },
                { icon: <Layers />, label: "Formats", value: "Multi", color: "bg-emerald-500", textColor: "text-white" },
                { icon: <Lock />, label: "Privacy", value: "Private", color: "bg-slate-900", textColor: "text-white" }
              ].map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className={`${card.color} ${card.textColor} p-8 rounded-[32px] ${i === 1 ? 'mt-0' : i === 2 ? 'mt-0' : 'mt-0'}`}
                >
                  {React.cloneElement(card.icon, { size: 32, className: "mb-6 opacity-50" })}
                  <h5 className="text-3xl font-bold mb-2">{card.value}</h5>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-60">{card.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>


    </div>
  );
};

export default Landing;
