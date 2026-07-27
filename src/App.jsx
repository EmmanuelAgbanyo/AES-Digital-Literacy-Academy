import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, Bot, PenTool, Hash, BarChart2, 
  Rocket, UserCircle, Target, TrendingUp, Briefcase, 
  CheckCircle2, Phone, Mail, ArrowRight, Users, BookOpen, Loader2, Star, Quote, ChevronDown, ChevronUp, PlayCircle, Award, Download, MessageSquare, Clock, FileText, Send, CheckCircle, Trophy, Zap, Headphones, Video, FileUp, Check, Pause, Sparkles, XCircle, Printer, RotateCcw, Lightbulb, Tag, HelpCircle, MessageCircle, ExternalLink, ChevronLeft, ChevronRight, Maximize2, Lock, Copy, ShieldCheck, CreditCard, Link as LinkIcon
} from 'lucide-react';

// --- Custom Social Icons ---
const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

// --- GEMINI API CALL HANDLER WITH EXPONENTIAL BACKOFF ---
const callGeminiAPI = async (userPrompt, chatHistory = []) => {
  // Check for available Gemini API Key from Vite env or global window
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY || import.meta.env?.GEMINI_API_KEY || window?.env?.GEMINI_API_KEY || "";
  
  if (!apiKey) {
    // Intelligent domain-aware fallback response if no API key is provided
    return generateSmartFallbackResponse(userPrompt);
  }

  const systemInstruction = `You are 'AES Mentor', an encouraging, highly practical AI Business Coach created by the Africa Entrepreneurship School (AES) Digital Literacy Academy. Your mission is to empower African MSMEs, small business owners, market vendors, fashion creators, retail shops, and solo entrepreneurs.
Give practical, action-oriented, and simple advice on:
- Brainstorming catchy, culturally resonant business names and taglines.
- Writing engaging social media captions for Instagram, Facebook, TikTok, and WhatsApp.
- Step-by-step guidance on Canva design, smartphone photography, and content scheduling.
- Simple explanations of business analytics, customer engagement, and productivity tools (ChatGPT, Gemini, Canva AI).
Keep answers friendly, clear, concise, formatted with simple bullet points or numbered steps where applicable, and avoid using raw markdown asterisks (* or **) or overly technical jargon. Use emojis for visual clarity.`;

  const contents = [
    { role: "user", parts: [{ text: systemInstruction }] },
    ...chatHistory.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    })),
    { role: "user", parts: [{ text: userPrompt }] }
  ];

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  let attempts = 0;
  const maxAttempts = 3;
  let delayMs = 1000;

  while (attempts < maxAttempts) {
    try {
      attempts++;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents })
      });

      if (response.status === 429 || response.status >= 500) {
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, delayMs));
          delayMs *= 2; // Exponential backoff (1s -> 2s -> 4s)
          continue;
        }
      }

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      const data = await response.json();
      const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (replyText) {
        return replyText;
      }
      break;
    } catch (err) {
      console.warn(`Gemini API call attempt ${attempts} failed:`, err);
      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs *= 2;
      }
    }
  }

  return generateSmartFallbackResponse(userPrompt);
};

// Domain-Specific Smart Fallback Engine for MSME Guidance (Clean, No Asterisks)
const generateSmartFallbackResponse = (prompt) => {
  const lower = prompt.toLowerCase();

  if (lower.includes("caption") || lower.includes("post") || lower.includes("instagram") || lower.includes("facebook") || lower.includes("social media")) {
    return `✨ 3 Ready-to-Use Social Media Captions for Your Business:

1. 🌟 The Value & Trust Post:
   "Quality you can trust, right in your neighborhood! 🛍️ Whether you're looking for top products or great service, we've got you covered. Visit us today or send a WhatsApp message to order! 💬 #SupportLocal #MSMEGhana #AfricanBusiness"

2. 🚀 The Behind-the-Scenes / Promo Post:
   "Hard work behind the scenes to deliver nothing but the best for our amazing customers! 📦🔥 Drop a 'YES' in the comments if you want exclusive discounts on our next batch! 👇 #DigitalLiteracy #SmallBusinessGrowth"

3. 💡 The Engagement Question Post:
   "Quick question for our community: What's your #1 favorite item from our store? Let us know below! 👇 We love hearing from you! ❤️ #CustomerLove #BusinessGrowth"

👉 Pro Tip: Pair these captions with a vibrant photo or a simple graphic designed on Canva!`;
  }

  if (lower.includes("name") || lower.includes("brand") || lower.includes("title") || lower.includes("business name")) {
    return `🏷️ 5 Creative Business Name & Tagline Ideas:

1. AfriTrend Digital – "Modern Solutions for Growing Businesses"
2. Kente & Craft Hub – "Authentic Style, Everyday Elegance"
3. SmartServe MSME – "Fast, Reliable & Convenient"
4. Vibrant Market Express – "Bringing Quality Directly to Your Doorstep"
5. GrowthCraft Enterprise – "Empowering African Commerce"

💡 Next Steps:
- Pick a name that is easy to spell and remember.
- Check if the Instagram / Facebook handle is available for consistency!`;
  }

  if (lower.includes("canva") || lower.includes("flyer") || lower.includes("graphic") || lower.includes("design")) {
    return `🎨 Essential Canva Design Checklist for MSMEs:

1. Keep it Clean: Use no more than 2 distinct font styles (one for headers, one for body text).
2. Brand Colors: Choose 2-3 main colors (e.g., Deep Blue + Warm Yellow/Gold) to build brand recognition.
3. High Contrast: Ensure text is easy to read on mobile screens (dark text on light background or vice versa).
4. Clear Call to Action: Always include your phone/WhatsApp number and location at the bottom of the flyer!

📱 Try downloading the free Canva Mobile App to design flyers right on your smartphone!`;
  }

  if (lower.includes("analytics") || lower.includes("reach") || lower.includes("growth") || lower.includes("insight") || lower.includes("sales")) {
    return `📊 3 Quick Actionable Steps to Boost Your Social Media Reach:

1. Post at Peak Hours: Check your Instagram/Facebook Insights to see when your audience is most active (usually 12 PM - 2 PM and 7 PM - 9 PM).
2. Use WhatsApp Status Daily: Upload 3-5 short updates/stories every morning to stay top-of-mind with existing contacts.
3. Engage Back Immediately: Reply to comments and direct messages within 15 minutes to trigger the social platform's algorithm for higher reach!`;
  }

  return `🤖 AES AI Business Coach Advice:

Great question! As an entrepreneur in the Digital Literacy Academy, building a strong digital footprint comes down to 3 core habits:

1. 🎯 Consistency: Post or update your customers at least 3-4 times a week.
2. 📱 Mobile First: Create content (photos, videos, captions) that is easy to read and view on smartphones.
3. ⚡ Automation: Use scheduling tools and AI prompt assistants to save at least 5 hours every week on admin tasks.

Need help with something specific? Try asking me: "Draft an Instagram caption", "Brainstorm business names", or "Explain Canva flyer design"!`;
};

// Clean Chat Message Formatter Component (Strips raw asterisks and formats lists & headings)
const FormattedChatMessage = ({ text, isUser }) => {
  if (!text) return null;

  // Clean out any raw markdown asterisks (* and **)
  const cleanText = text.replace(/\*\*/g, '').replace(/\*/g, '');
  const lines = cleanText.split('\n');

  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        // Check for bullet point or numbered item
        const isBullet = trimmed.startsWith('-') || trimmed.startsWith('•');
        const isNumbered = /^\d+[\.\)]/.test(trimmed);

        if (isBullet || isNumbered) {
          const content = trimmed.replace(/^[-•]\s*/, '').replace(/^\d+[\.\)]\s*/, '');
          const numberLabel = trimmed.match(/^\d+[\.\)]/)?.[0];

          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className={`text-xs font-bold mt-0.5 flex-shrink-0 ${isUser ? 'text-yellow-300' : 'text-blue-900 font-extrabold'}`}>
                {isNumbered ? numberLabel : '•'}
              </span>
              <span className="flex-1">{content}</span>
            </div>
          );
        }

        const isHeader = trimmed.endsWith(':') || (idx === 0 && lines.length > 1);

        return (
          <p 
            key={idx} 
            className={`${isHeader && !isUser ? 'font-bold text-blue-950 text-xs sm:text-sm' : ''}`}
          >
            {trimmed}
          </p>
        );
      })}
    </div>
  );
};

const App = () => {
  const [view, setView] = useState('home'); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [formStatus, setFormStatus] = useState('idle'); 
  const [formData, setFormData] = useState({ name: '', business: '', phone: '' });
  const [activeFaq, setActiveFaq] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e, id) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; 
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80';

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = fallbackImage;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    setFormStatus('loading');
    setTimeout(() => {
      setFormStatus('success');
      setTimeout(() => { setFormStatus('idle'); setFormData({ name: '', business: '', phone: '' }); }, 6000);
    }, 1500);
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });
  const toggleFaq = (index) => setActiveFaq(activeFaq === index ? null : index);

  // --- Data Arrays ---
  const curriculum = [
    { title: "AI Tools for Productivity", description: "Learn to use tools like ChatGPT, Gemini, and Canva AI to save time, automate tasks, and get more done.", icon: <Bot className="w-8 h-8 text-blue-800" /> },
    { title: "Social Media Strategy & Branding", description: "Build a strong online presence, create engaging content, and stand out in the digital marketplace.", icon: <Hash className="w-8 h-8 text-blue-800" /> },
    { title: "Content Creation & Automation", description: "Master digital content creation—from graphics to captions—and learn how to schedule and automate your marketing.", icon: <PenTool className="w-8 h-8 text-blue-800" /> },
    { title: "Analytics, Growth & Engagement", description: "Track your digital performance, grow your audience, and actively engage your business community.", icon: <BarChart2 className="w-8 h-8 text-blue-800" /> }
  ];

  const benefits = [
    { title: "Boost Productivity", desc: "Use digital and AI tools to save time and accomplish more daily.", icon: <Rocket className="w-6 h-6 text-yellow-400" /> },
    { title: "Build Your Brand", desc: "Create a strong, professional online presence that builds trust.", icon: <UserCircle className="w-6 h-6 text-yellow-400" /> },
    { title: "Grow Your Reach", desc: "Learn proven marketing strategies to grow your audience.", icon: <Target className="w-6 h-6 text-yellow-400" /> },
    { title: "Increase Sales & Efficiency", desc: "Market smarter, serve better, and increase your bottom line.", icon: <TrendingUp className="w-6 h-6 text-yellow-400" /> },
    { title: "Career & Business Growth", desc: "Gain the in-demand digital skills needed to advance and scale.", icon: <Briefcase className="w-6 h-6 text-yellow-400" /> }
  ];

  const faqs = [
    { question: "Do I need a laptop to join the Academy?", answer: "While a laptop is highly recommended for some of our advanced automation and AI tools, many of the strategies, content creation, and social media tasks can be managed effectively using just a modern smartphone. We tailor our guidance to work with the tools you have." },
    { question: "I'm not very 'tech-savvy'. Will I be able to keep up?", answer: "Absolutely! The Digital Literacy Academy is specifically designed for beginners and traditional business owners. Our expert instructors break everything down into simple, easy-to-understand, and practical steps." },
    { question: "Is this training only for large businesses?", answer: "No, this is built precisely for Micro, Small, and Medium Enterprises (MSMEs), informal businesses, startups, and solo entrepreneurs." },
    { question: "Will there be a certificate after completion?", answer: "Yes. Upon successful completion of the Academy's core modules and practical exercises, you will be awarded a certificate of completion from the Africa Entrepreneurship School." }
  ];

  const testimonials = [
    { quote: "The Digital Literacy Academy completely changed how I run my fashion business. Using AI tools for my social media captions saved me hours every week, and my online inquiries have doubled!", name: "Grace O.", business: "Fashion Entrepreneur" },
    { quote: "As a small retail owner, I was intimidated by technology. The instructors broke everything down simply. Now, I manage my inventory and marketing right from my smartphone.", name: "Emmanuel M.", business: "Retail Shop Owner" },
    { quote: "The hands-on practical sessions were exactly what I needed. It wasn't just theory; we actually set up our digital profiles during the class. Highly recommended for any MSME!", name: "Sarah T.", business: "Food & Beverage Startup" }
  ];

  const galleryImages = [
    { url: "/gdrive/user_upload_3.jpg", title: "DLA Academy Team & Graduates", category: "graduates", tag: "Academy Team" },
    { url: "/gdrive/user_upload_2.jpg", title: "One-on-One Practical Mentorship", category: "mentorship", tag: "Mentorship" },
    { url: "/gdrive/user_upload_1.jpg", title: "DLA Classroom Training Session", category: "training", tag: "Classroom" },
    { url: "/gdrive/img_1.jpg", title: "AES DLA Cohort Session", category: "training", tag: "Cohort" },
    { url: "/gdrive/img_3.jpg", title: "Digital Literacy Training", category: "training", tag: "Training" },
    { url: "/gdrive/img_4.jpg", title: "Hands-on Workshop", category: "workshops", tag: "Workshop" },
    { url: "/gdrive/img_5.jpg", title: "Strategy & Mentorship", category: "mentorship", tag: "Strategy" },
    { url: "/gdrive/img_6.jpg", title: "MSME Group Discussion", category: "workshops", tag: "Discussion" },
    { url: "/gdrive/img_7.jpg", title: "Mobile Content Creation", category: "workshops", tag: "Content Creation" },
    { url: "/gdrive/img_8.jpg", title: "AI Productivity Class", category: "training", tag: "AI Productivity" },
    { url: "/gdrive/img_9.jpg", title: "Canva Design Practice", category: "workshops", tag: "Canva Practice" },
    { url: "/gdrive/img_10.jpg", title: "Social Media Strategy", category: "training", tag: "Strategy" },
    { url: "/gdrive/img_11.jpg", title: "Business Growth Mentorship", category: "mentorship", tag: "Mentorship" },
    { url: "/gdrive/img_12.jpg", title: "Peer Collaboration", category: "workshops", tag: "Collaboration" },
    { url: "/gdrive/img_13.jpg", title: "Practical Application", category: "workshops", tag: "Hands-on" },
    { url: "/gdrive/img_14.jpg", title: "Cohort Presentation Day", category: "graduates", tag: "Presentations" }
  ];

  const filteredGalleryImages = activeCategory === 'all'
    ? galleryImages
    : galleryImages.filter(img => img.category === activeCategory);

  // --- FLOATING AI BUSINESS MENTOR CHATBOT COMPONENT ---
  const AIBusinessMentor = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
      {
        id: 1,
        sender: 'ai',
        text: "👋 Hi John! I'm your AES AI Business Mentor powered by Gemini. Ask me to draft social media captions, brainstorm business names, or explain any module concept!",
        time: "Just now"
      }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
      if (isOpen) {
        scrollToBottom();
      }
    }, [messages, isTyping, isOpen]);

    const handleSendMessage = async (textToSend) => {
      const query = textToSend || input;
      if (!query.trim() || isTyping) return;

      const userMsg = {
        id: Date.now(),
        sender: 'user',
        text: query,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, userMsg]);
      if (!textToSend) setInput('');
      setIsTyping(true);

      try {
        const aiResponseText = await callGeminiAPI(query, messages);
        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: aiResponseText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      } catch (err) {
        const fallbackMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: generateSmartFallbackResponse(query),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, fallbackMsg]);
      } finally {
        setIsTyping(false);
      }
    };

    const handleClearChat = () => {
      setMessages([
        {
          id: Date.now(),
          sender: 'ai',
          text: "Chat cleared! How can I assist your business today?",
          time: "Just now"
        }
      ]);
    };

    const suggestionChips = [
      { label: "📱 Draft Instagram Captions", prompt: "Draft 3 Instagram captions for my small retail business." },
      { label: "🏷️ Business Name Ideas", prompt: "Brainstorm 5 creative business names for an online boutique." },
      { label: "📊 Increase Facebook Reach", prompt: "How do I increase my Facebook page engagement and sales?" },
      { label: "🎨 Canva Design Tips", prompt: "Give me step-by-step tips to design a professional flyer in Canva." }
    ];

    return (
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen ? (
          // Minimized Floating Action Button
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-3 bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white px-5 py-3.5 rounded-full shadow-2xl hover:scale-105 border-2 border-yellow-400/80 transition-all duration-300 group cursor-pointer"
          >
            <div className="relative">
              <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-blue-950 shadow-md">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black text-yellow-400 uppercase tracking-wider">AI Business Mentor</p>
              <p className="text-[11px] text-blue-200 font-medium">Powered by Gemini</p>
            </div>
            <span className="bg-yellow-400/20 text-yellow-300 text-xs px-2.5 py-0.5 rounded-full font-bold border border-yellow-400/30">
              Ask AI
            </span>
          </button>
        ) : (
          // Expanded Conversational Chat Widget Window
          <div className="w-[92vw] sm:w-[420px] h-[560px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Widget Header */}
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 p-4 text-white flex justify-between items-center border-b border-blue-800">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-blue-950 font-bold shadow-md">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-blue-950 rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                    AES AI Business Mentor
                    <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-green-500/30">Gemini 1.5</span>
                  </h3>
                  <p className="text-[11px] text-yellow-400/90 font-medium">Real-time Entrepreneur Guidance</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={handleClearChat}
                  title="Clear conversation"
                  className="p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Suggestion Chips Header */}
            <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex gap-2 overflow-x-auto hide-scrollbar">
              {suggestionChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.prompt)}
                  disabled={isTyping}
                  className="bg-white border border-slate-200 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap hover:bg-yellow-50 hover:border-yellow-300 hover:text-blue-900 transition-colors shadow-2xs flex items-center gap-1 cursor-pointer flex-shrink-0"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Chat Conversation Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {msg.sender === 'ai' && (
                      <div className="w-8 h-8 rounded-full bg-blue-950 text-yellow-400 flex items-center justify-center flex-shrink-0 font-bold border border-yellow-400/40 shadow-sm mt-1">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-blue-900 text-white rounded-tr-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none border-l-4 border-l-yellow-400'
                    }`}>
                      <FormattedChatMessage text={msg.text} isUser={msg.sender === 'user'} />
                      <span className={`block text-[10px] mt-1.5 font-medium ${msg.sender === 'user' ? 'text-blue-200 text-right' : 'text-slate-400'}`}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Real-time Typing Indicator State */}
              {isTyping && (
                <div className="flex justify-start items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-950 text-yellow-400 flex items-center justify-center font-bold border border-yellow-400/40 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-yellow-500" />
                    <span className="text-xs text-slate-500 font-medium">AES Mentor is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AES AI Mentor anything..."
                disabled={isTyping}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-all disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-9 h-9 bg-blue-950 text-yellow-400 rounded-full flex items-center justify-center hover:bg-blue-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-md cursor-pointer flex-shrink-0"
              >
                <Send className="w-4 h-4 ml-[-1px]" />
              </button>
            </form>
          </div>
        )}
      </div>
    );
  };

  // --- LMS DASHBOARD COMPONENT WITH PAYSTACK GATE & MAGIC LINK CONTINUITY ---
  const Dashboard = () => {
    const [modules, setModules] = useState([
      { id: 1, title: "AI Tools for Productivity", duration: "15 min", completed: true, freePreview: true, desc: "An introduction to AI tools like ChatGPT and Gemini. Learn how to formulate basic prompts to save hours on administrative tasks.", assignment: "Upload a screenshot of your first successful ChatGPT prompt and the AI's response." },
      { id: 2, title: "Social Media Automation", duration: "22 min", completed: false, freePreview: false, desc: "Discover how to schedule a month's worth of content across Facebook and Instagram using free automation platforms.", assignment: "Connect your Instagram to Meta Business Suite and upload a screenshot showing one scheduled post." },
      { id: 3, title: "Canva Design Masterclass", duration: "18 min", completed: false, freePreview: false, desc: "Step-by-step guide to creating professional business flyers, logos, and social media posts using Canva's templates.", assignment: "Download your newly created business flyer from Canva and upload it here for review." },
      { id: 4, title: "Understanding Analytics", duration: "12 min", completed: false, freePreview: false, desc: "Learn how to read Facebook and Instagram insights to understand what content drives the most sales.", assignment: "Take a screenshot of your Insights dashboard showing your most engaged post of the week." }
    ]);

    const [currentModule, setCurrentModule] = useState(0);
    const [lmsTab, setLmsTab] = useState('overview');
    const [isAudioMode, setIsAudioMode] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [assignmentUploaded, setAssignmentUploaded] = useState(false);
    const [discussionMessages, setDiscussionMessages] = useState([
      { id: 1, author: "Akosua M.", avatar: "AK", color: "purple", date: "2 days ago", text: "Can I use the free version of Canva to do everything shown in this module?" },
      { id: 2, author: "AES Instructor", avatar: "AES", color: "yellow", isInstructor: true, date: "1 day ago", text: "Yes Akosua! Everything we teach is accessible via the free version. The pro version just adds extra templates and the background remover." }
    ]);
    const [newQuestionText, setNewQuestionText] = useState('');

    // Paystack & Magic Link State
    const [studentInfo, setStudentInfo] = useState({ name: 'John Doe', phone: '', email: '' });
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState('info'); // 'info' | 'payment' | 'success'
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [magicLinkUrl, setMagicLinkUrl] = useState('');
    const [copiedLink, setCopiedLink] = useState(false);

    // Auto-login via Magic Link URL token or LocalStorage
    useEffect(() => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token') || urlParams.get('magic');
      const userFromUrl = urlParams.get('user');
      const savedSessionStr = localStorage.getItem('dla_student_session');

      if (token) {
        setIsEnrolled(true);
        const name = userFromUrl ? decodeURIComponent(userFromUrl) : 'Enrolled Student';
        setStudentInfo(prev => ({ ...prev, name }));
        const link = `${window.location.origin}${window.location.pathname}?token=${token}&user=${encodeURIComponent(name)}`;
        setMagicLinkUrl(link);
      } else if (savedSessionStr) {
        try {
          const parsed = JSON.parse(savedSessionStr);
          if (parsed && parsed.isEnrolled) {
            setIsEnrolled(true);
            setStudentInfo(parsed.studentInfo || { name: 'John Doe', phone: '', email: '' });
            setMagicLinkUrl(parsed.magicLinkUrl || '');
          }
        } catch (e) {
          console.warn("Could not parse saved session", e);
        }
      }
    }, []);

    const progress = Math.round((modules.filter(m => m.completed).length / modules.length) * 100);
    const completedCount = modules.filter(m => m.completed).length;
    const activeData = modules[currentModule];

    const badges = [
      { id: 1, title: "First Step", desc: "Complete 1 module", req: 1, icon: <Star className="w-6 h-6" /> },
      { id: 2, title: "Momentum", desc: "Complete 2 modules", req: 2, icon: <Zap className="w-6 h-6" /> },
      { id: 3, title: "Graduate", desc: "Complete all modules", req: modules.length, icon: <Trophy className="w-6 h-6" /> }
    ];

    const toggleComplete = () => {
      if (!isEnrolled && !activeData.freePreview) {
        setShowPaymentModal(true);
        setCheckoutStep('info');
        return;
      }
      const newModules = [...modules];
      newModules[currentModule].completed = !newModules[currentModule].completed;
      setModules(newModules);
    };

    const handleSelectModule = (index) => {
      if (!isEnrolled && !modules[index].freePreview) {
        setShowPaymentModal(true);
        setCheckoutStep('info');
        return;
      }
      setCurrentModule(index);
      setLmsTab('overview');
    };

    const handleInfoSubmit = (e) => {
      e.preventDefault();
      if (!studentInfo.name.trim() || !studentInfo.phone.trim()) {
        alert("Please enter your full name and phone number.");
        return;
      }
      setCheckoutStep('payment');
    };

    const handlePaystackPayment = () => {
      setIsProcessingPayment(true);
      setTimeout(() => {
        setIsProcessingPayment(false);
        const newToken = 'dla_access_' + Math.random().toString(36).substring(2, 9);
        const link = `${window.location.origin}${window.location.pathname}?token=${newToken}&user=${encodeURIComponent(studentInfo.name)}`;
        
        setMagicLinkUrl(link);
        setIsEnrolled(true);
        setCheckoutStep('success');

        localStorage.setItem('dla_student_session', JSON.stringify({
          isEnrolled: true,
          studentInfo,
          magicLinkUrl: link,
          token: newToken,
          enrolledAt: new Date().toISOString()
        }));
      }, 2000);
    };

    const handleCopyMagicLink = () => {
      if (magicLinkUrl) {
        navigator.clipboard.writeText(magicLinkUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 3000);
      }
    };

    const handleAssignmentUpload = () => {
      if (!isEnrolled && !activeData.freePreview) {
        setShowPaymentModal(true);
        setCheckoutStep('info');
        return;
      }
      setAssignmentUploaded(true);
    };

    const handleSendQuestion = (e) => {
      e.preventDefault();
      if (!newQuestionText.trim()) return;
      const userMsg = {
        id: Date.now(),
        author: `${studentInfo.name || 'Student'} (You)`,
        avatar: studentInfo.name ? studentInfo.name.substring(0, 2).toUpperCase() : 'ST',
        color: "blue",
        date: "Just now",
        text: newQuestionText
      };
      setDiscussionMessages(prev => [...prev, userMsg]);
      setNewQuestionText('');

      setTimeout(() => {
        const autoReply = {
          id: Date.now() + 1,
          author: "AES Instructor",
          avatar: "AES",
          color: "yellow",
          isInstructor: true,
          date: "Just now",
          text: `Thanks for asking! Our instructor has logged your question about "${activeData.title}". In the meantime, feel free to ask your floating AI Business Mentor at the bottom right!`
        };
        setDiscussionMessages(prev => [...prev, autoReply]);
      }, 1200);
    };

    useEffect(() => {
      setAssignmentUploaded(false);
      setIsPlaying(false);
    }, [currentModule]);

    return (
      <div className="min-h-screen bg-slate-50 pt-24 px-4 pb-20 font-sans text-slate-900 relative">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <button onClick={() => setView('home')} className="flex items-center text-slate-600 hover:text-blue-900 font-bold transition-colors cursor-pointer">
              <ArrowRight className="w-4 h-4 mr-2 rotate-180" /> Back to Main Website
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {isEnrolled ? (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => { setShowPaymentModal(true); setCheckoutStep('success'); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-400/20 text-yellow-800 border border-yellow-300 rounded-full text-xs font-bold hover:bg-yellow-400/30 transition-colors cursor-pointer"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-yellow-600" /> My Magic Link
                  </button>
                  <span className="bg-green-100 text-green-800 text-[11px] font-bold px-2.5 py-1 rounded-full border border-green-200 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-green-600" /> Enrolled
                  </span>
                </div>
              ) : (
                <button 
                  onClick={() => { setShowPaymentModal(true); setCheckoutStep('info'); }}
                  className="bg-yellow-400 hover:bg-yellow-500 text-blue-950 px-4 py-2 rounded-full text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer transition-all transform hover:scale-105"
                >
                  <Lock className="w-3.5 h-3.5" /> Unlock Full Access (GHS 150)
                </button>
              )}

              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-blue-900">{studentInfo.name || 'Student Portal'}</p>
                  <p className="text-xs text-slate-500">{isEnrolled ? 'Verified Learner' : 'Preview Guest'}</p>
                </div>
                <div className="w-10 h-10 bg-blue-900 text-yellow-400 rounded-full flex items-center justify-center font-bold border border-yellow-400/50 shadow-sm">
                  {studentInfo.name ? studentInfo.name.substring(0, 2).toUpperCase() : 'ST'}
                </div>
              </div>
            </div>
          </div>

          {/* Unenrolled Banner Notification */}
          {!isEnrolled && (
            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white flex flex-col md:flex-row items-center justify-between gap-4 border border-yellow-400/40 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-400 text-blue-950 rounded-full flex items-center justify-center font-black shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-yellow-300">You are currently in Preview Mode</h4>
                  <p className="text-xs text-blue-100">Enroll with your name & phone number to unlock all 4 modules, assignments, and your official AES certificate via Paystack.</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowPaymentModal(true); setCheckoutStep('info'); }}
                className="bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 shadow-md flex items-center gap-2"
              >
                Enroll Now (GHS 150) <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column: Media & Tabs */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Media Player Area */}
              <div>
                <div className="flex justify-between items-end mb-2">
                  <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider px-1">
                    Module {currentModule + 1} Media {!isEnrolled && activeData.freePreview && <span className="text-green-600 font-bold ml-2">(Free Preview)</span>}
                  </h2>
                  {/* Audio/Video Toggle */}
                  <button 
                    onClick={() => { setIsAudioMode(!isAudioMode); setIsPlaying(false); }} 
                    className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full transition-colors shadow-sm cursor-pointer ${isAudioMode ? 'bg-yellow-100 text-yellow-800 border border-yellow-200 hover:bg-yellow-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                  >
                    {isAudioMode ? <Video className="w-4 h-4" /> : <Headphones className="w-4 h-4" />}
                    {isAudioMode ? "Switch to Video" : "Low Data Audio Mode"}
                  </button>
                </div>

                {!isEnrolled && !activeData.freePreview ? (
                  // Locked Module Overlay Screen
                  <div className="bg-slate-900 rounded-2xl p-10 text-center text-white border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center min-h-[340px]">
                    <div className="w-16 h-16 bg-yellow-400/20 text-yellow-400 border border-yellow-400/40 rounded-full flex items-center justify-center mb-4 animate-bounce">
                      <Lock className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-2">{activeData.title} is Locked</h3>
                    <p className="text-slate-300 text-sm max-w-md mx-auto mb-6">
                      Complete your enrollment to unlock full access to this video, course materials, assignments, and certified mentorship.
                    </p>
                    <button 
                      onClick={() => { setShowPaymentModal(true); setCheckoutStep('info'); }}
                      className="bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black px-8 py-3 rounded-full text-sm uppercase tracking-wider shadow-xl transition-all cursor-pointer transform hover:scale-105 flex items-center gap-2"
                    >
                      Unlock Module via Paystack (GHS 150) <CreditCard className="w-4 h-4" />
                    </button>
                  </div>
                ) : isAudioMode ? (
                  // Audio-Only Player
                  <div className="bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-8 border border-slate-800 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-blue-900/20 opacity-50"></div>
                    <div className="relative z-10 flex flex-col items-center w-full">
                      <div className="w-20 h-20 bg-blue-900/80 rounded-full flex items-center justify-center mb-6 shadow-xl border border-blue-700/50 relative">
                        <Headphones className="w-10 h-10 text-yellow-400" />
                        {isPlaying && (
                          <div className="absolute inset-0 border-2 border-yellow-400 rounded-full animate-ping opacity-30"></div>
                        )}
                      </div>
                      <h3 className="text-white font-bold text-xl mb-2 text-center">{activeData.title}</h3>
                      <p className="text-yellow-400 text-xs font-bold bg-yellow-400/10 px-3 py-1 rounded-full mb-6 border border-yellow-400/20">Data Saver Mode (Audio Only)</p>
                      
                      <div className="w-full max-w-md flex items-center gap-4 text-white/80">
                        <button 
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="text-white hover:text-yellow-400 transition-colors p-1 cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-8 h-8" /> : <PlayCircle className="w-8 h-8 text-yellow-400" />}
                        </button>
                        <div className="flex-1 bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div className={`h-full bg-yellow-400 transition-all duration-300 ${isPlaying ? 'w-2/3' : 'w-1/4'}`}></div>
                        </div>
                        <span className="text-xs font-mono">{activeData.duration}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Video Player Simulation
                  <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl aspect-video relative group border border-slate-800">
                    <img 
                      src="/gdrive/img_1.jpg" 
                      alt="Course Video Thumbnail" 
                      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
                      onError={handleImageError} 
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-6 text-center">
                      <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-20 h-20 bg-yellow-400 text-blue-950 rounded-full flex items-center justify-center mb-4 shadow-2xl hover:scale-110 transition-transform cursor-pointer group-hover:bg-yellow-300"
                      >
                        {isPlaying ? <Pause className="w-8 h-8" /> : <PlayCircle className="w-10 h-10 ml-1" />}
                      </button>
                      <h3 className="text-white font-extrabold text-xl sm:text-2xl drop-shadow-md">{activeData.title}</h3>
                      <p className="text-yellow-400/90 text-sm font-medium mt-1">Africa Entrepreneurship School • Masterclass</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Module Details & Action Bar */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
                  <div>
                    <span className="text-xs font-bold text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full inline-block mb-2 border border-yellow-200">
                      Module {activeData.id} of {modules.length}
                    </span>
                    <h1 className="text-2xl font-black text-blue-950">{activeData.title}</h1>
                  </div>

                  <button 
                    onClick={toggleComplete}
                    className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2 ${activeData.completed ? 'bg-green-100 text-green-800 border border-green-200 hover:bg-green-200' : 'bg-blue-900 text-white hover:bg-blue-800'}`}
                  >
                    {activeData.completed ? <CheckCircle className="w-4 h-4 text-green-600" /> : <div className="w-4 h-4 rounded-full border-2 border-white"></div>}
                    {activeData.completed ? 'Completed' : 'Mark as Completed'}
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-200 gap-6 mb-6 overflow-x-auto hide-scrollbar">
                  {['overview', 'assignment', 'resources', 'q&a discussion'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setLmsTab(tab)}
                      className={`pb-3 text-sm font-bold capitalize transition-colors whitespace-nowrap cursor-pointer relative ${lmsTab === tab ? 'text-blue-900' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {tab}
                      {lmsTab === tab && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400 rounded-full"></div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[160px]">
                  {lmsTab === 'overview' && (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">About This Module</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">{activeData.desc}</p>
                      
                      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <p className="text-[11px] text-slate-400 uppercase font-bold">Duration</p>
                          <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5"><Clock className="w-4 h-4 text-blue-800" /> {activeData.duration}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <p className="text-[11px] text-slate-400 uppercase font-bold">Format</p>
                          <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5"><Video className="w-4 h-4 text-blue-800" /> Video & Audio</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2 sm:col-span-1">
                          <p className="text-[11px] text-slate-400 uppercase font-bold">Access</p>
                          <p className="text-sm font-bold text-green-700 flex items-center gap-1.5 mt-0.5"><ShieldCheck className="w-4 h-4 text-green-600" /> Lifetime</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {lmsTab === 'assignment' && (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="bg-yellow-50/50 p-4 rounded-xl border border-yellow-200">
                        <h4 className="font-bold text-blue-950 text-sm mb-1">Practical Assignment Task</h4>
                        <p className="text-xs text-slate-700 leading-relaxed">{activeData.assignment}</p>
                      </div>

                      <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-blue-400 transition-colors bg-slate-50/50">
                        {assignmentUploaded ? (
                          <div className="text-center py-2 animate-in zoom-in-95 duration-200">
                            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                            <p className="text-sm font-bold text-slate-800">Assignment Submitted Successfully!</p>
                            <p className="text-xs text-slate-500 mt-1">Our AES instructor will grade your submission within 24 hours.</p>
                          </div>
                        ) : (
                          <div>
                            <FileUp className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                            <p className="text-sm font-bold text-slate-700 mb-1">Upload Your Practical Assignment</p>
                            <p className="text-xs text-slate-400 mb-4">PNG, JPG, or PDF (Max 10MB)</p>
                            <button 
                              onClick={handleAssignmentUpload}
                              className="px-5 py-2.5 bg-blue-900 text-white rounded-xl text-xs font-bold hover:bg-blue-800 transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2"
                            >
                              <FileUp className="w-4 h-4" /> Browse File
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {lmsTab === 'resources' && (
                    <div className="space-y-3 animate-in fade-in duration-300">
                      <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Downloadable Resources</h3>
                      {[
                        { name: `Module ${currentModule + 1} Executive Summary & Cheat Sheet.pdf`, size: '1.4 MB' },
                        { name: 'AES MSME Prompt Engineering Guide.pdf', size: '2.8 MB' }
                      ].map((doc, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => alert(`Downloading: ${doc.name}`)}
                          className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-blue-200 transition-colors group cursor-pointer shadow-sm hover:shadow"
                        >
                          <div className="flex items-center gap-4 overflow-hidden">
                            <FileText className="w-10 h-10 text-blue-800 p-2 bg-blue-100 rounded-lg flex-shrink-0" />
                            <div className="truncate">
                              <p className="font-medium text-slate-700 group-hover:text-blue-900 truncate text-sm">{doc.name}</p>
                              <p className="text-xs text-slate-400">{doc.size}</p>
                            </div>
                          </div>
                          <Download className="w-5 h-5 text-slate-400 group-hover:text-blue-600 flex-shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}

                  {lmsTab === 'q&a discussion' && (
                    <div className="animate-in fade-in duration-300 flex flex-col h-full">
                      <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                        {discussionMessages.map(msg => (
                          <div key={msg.id} className="flex gap-4">
                            <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm shadow-sm ${msg.isInstructor ? 'bg-yellow-400 text-blue-900' : 'bg-blue-100 text-blue-800'}`}>
                              {msg.isInstructor ? <Bot className="w-5 h-5" /> : msg.avatar}
                            </div>
                            <div className={`p-4 rounded-2xl rounded-tl-none border shadow-sm ${msg.isInstructor ? 'bg-blue-50 border-blue-100' : 'bg-slate-50 border-slate-100'}`}>
                              <p className={`text-sm font-bold mb-1 ${msg.isInstructor ? 'text-blue-900' : 'text-slate-900'}`}>
                                {msg.author} <span className="text-xs text-slate-400 font-normal ml-2">{msg.date}</span>
                              </p>
                              <p className="text-sm text-slate-700">{msg.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleSendQuestion} className="relative mt-auto">
                        <input 
                          type="text" 
                          value={newQuestionText}
                          onChange={(e) => setNewQuestionText(e.target.value)}
                          placeholder="Ask a question about this module..." 
                          className="w-full bg-slate-50 border border-slate-200 rounded-full pl-6 pr-14 py-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400" 
                        />
                        <button 
                          type="submit"
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-900 rounded-full flex items-center justify-center text-white hover:bg-blue-800 transition-colors cursor-pointer"
                        >
                          <Send className="w-4 h-4 ml-[-2px]" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Progress & Modules */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Progress Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-end mb-4">
                  <h3 className="font-bold text-blue-900 flex items-center gap-2"><Award className="text-yellow-500" /> Your Progress</h3>
                  <span className="text-2xl font-black text-blue-900">{progress}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full mb-3 overflow-hidden shadow-inner">
                  <div className="h-full bg-green-500 rounded-full transition-all duration-1000 ease-out" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-xs font-medium text-slate-500 text-center">{completedCount} of {modules.length} modules completed</p>
              </div>

              {/* Modules List */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-blue-900 mb-4 text-sm uppercase tracking-wider">Course Content</h3>
                <div className="space-y-3">
                  {modules.map((m, i) => {
                    const isLocked = !isEnrolled && !m.freePreview;
                    return (
                      <div
                        key={i}
                        onClick={() => handleSelectModule(i)}
                        className={`p-4 rounded-xl cursor-pointer transition-all border ${currentModule === i ? 'bg-blue-50/50 border-blue-200 shadow-sm' : 'border-transparent hover:bg-slate-50 hover:border-slate-200'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0">
                              {m.completed ? (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                              ) : isLocked ? (
                                <Lock className="w-4 h-4 text-slate-400" />
                              ) : (
                                <div className={`w-5 h-5 rounded-full border-2 ${currentModule === i ? 'border-blue-500' : 'border-slate-300'}`}></div>
                              )}
                            </div>
                            <div>
                              <p className={`text-sm font-bold leading-tight mb-1 ${currentModule === i ? 'text-blue-900' : 'text-slate-700'}`}>{m.title}</p>
                              <p className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {m.duration}</p>
                            </div>
                          </div>

                          {isLocked && (
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1">
                              <Lock className="w-3 h-3 text-yellow-600" /> Locked
                            </span>
                          )}
                          {!isEnrolled && m.freePreview && (
                            <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded border border-green-200">
                              Free
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Achievements Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-blue-900 mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-500" /> Achievements
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {badges.map((badge) => {
                    const isEarned = completedCount >= badge.req;
                    return (
                      <div key={badge.id} className="flex flex-col items-center group relative cursor-help">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-2 transition-all duration-500 ${isEarned ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 text-yellow-600 shadow-md shadow-yellow-200/50 border border-yellow-300 transform group-hover:scale-110' : 'bg-slate-100 text-slate-300 border border-slate-200 grayscale'}`}>
                          {badge.icon}
                        </div>
                        <span className={`text-[11px] font-bold text-center leading-tight transition-colors ${isEarned ? 'text-blue-900' : 'text-slate-400'}`}>{badge.title}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* PAYSTACK ACCESS GATE & MAGIC LINK MODAL */}
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 relative">
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 cursor-pointer rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>

              {/* STEP 1: STUDENT INFO FORM */}
              {checkoutStep === 'info' && (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-blue-900 text-yellow-400 rounded-2xl flex items-center justify-center font-bold shadow-md">
                      <UserCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-blue-950">Student Registration</h3>
                      <p className="text-xs text-slate-500">Enter your details to enroll in the Academy</p>
                    </div>
                  </div>

                  <form onSubmit={handleInfoSubmit} className="space-y-4 mt-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
                      <input 
                        type="text" 
                        required
                        value={studentInfo.name}
                        onChange={(e) => setStudentInfo({ ...studentInfo, name: e.target.value })}
                        placeholder="e.g. Abena Mensah"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone Number (WhatsApp)</label>
                      <input 
                        type="tel" 
                        required
                        value={studentInfo.phone}
                        onChange={(e) => setStudentInfo({ ...studentInfo, phone: e.target.value })}
                        placeholder="e.g. 055 771 8472"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address (For Magic Link)</label>
                      <input 
                        type="email" 
                        required
                        value={studentInfo.email}
                        onChange={(e) => setStudentInfo({ ...studentInfo, email: e.target.value })}
                        placeholder="e.g. abena@example.com"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:bg-white"
                      />
                    </div>

                    <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100 flex items-start gap-3 text-xs text-blue-900">
                      <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                      <p>Your magic access link will be sent to your WhatsApp & Email immediately after payment.</p>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black py-3.5 rounded-xl uppercase tracking-wider text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                      Proceed to Paystack Payment <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* STEP 2: PAYSTACK CHECKOUT SIMULATION / TRIGGER */}
              {checkoutStep === 'payment' && (
                <div>
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-900 to-blue-950 text-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg border border-yellow-400/40">
                      <CreditCard className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black text-blue-950">Paystack Checkout</h3>
                    <p className="text-xs text-slate-500">Secure Payment for AES Digital Literacy Academy</p>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 mb-6">
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                      <span className="font-bold text-slate-600">Student</span>
                      <span className="font-extrabold text-blue-950">{studentInfo.name}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                      <span className="font-bold text-slate-600">Phone</span>
                      <span className="font-medium text-slate-800">{studentInfo.phone}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm pt-1">
                      <span className="font-bold text-slate-700">Course Fee</span>
                      <span className="text-xl font-black text-blue-950">GHS 150.00</span>
                    </div>
                  </div>

                  {isProcessingPayment ? (
                    <div className="py-8 text-center space-y-3">
                      <Loader2 className="w-10 h-10 text-yellow-500 animate-spin mx-auto" />
                      <p className="text-sm font-bold text-blue-900">Connecting to Paystack Gateway...</p>
                      <p className="text-xs text-slate-400">Verifying Mobile Money / Card Payment...</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button 
                        onClick={handlePaystackPayment}
                        className="w-full bg-[#09A5DB] hover:bg-[#0896C7] text-white font-black py-4 rounded-xl text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-5 h-5 text-white" /> Pay GHS 150.00 with Paystack
                      </button>
                      
                      <button 
                        onClick={() => setCheckoutStep('info')}
                        className="w-full text-slate-500 text-xs font-bold py-2 hover:text-slate-800 transition-colors"
                      >
                        ← Back to Edit Info
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: MAGIC LINK & CONTINUITY SUCCESS */}
              {checkoutStep === 'success' && (
                <div className="text-center animate-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-green-300 shadow-md">
                    <CheckCircle className="w-10 h-10" />
                  </div>

                  <h3 className="text-2xl font-black text-blue-950 mb-1">Payment Successful! 🎉</h3>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto mb-6">
                    Welcome to the Academy, <strong>{studentInfo.name}</strong>! Your access is now active across all devices.
                  </p>

                  {/* Magic Link Container */}
                  <div className="bg-yellow-50 p-5 rounded-2xl border-2 border-yellow-300 text-left mb-6 relative">
                    <div className="flex items-center gap-2 mb-2">
                      <LinkIcon className="w-4 h-4 text-yellow-700" />
                      <span className="text-xs font-extrabold uppercase text-yellow-900 tracking-wider">Your Personal Magic Access Link</span>
                    </div>
                    
                    <input 
                      type="text" 
                      readOnly 
                      value={magicLinkUrl} 
                      className="w-full bg-white border border-yellow-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-700 select-all mb-3"
                    />

                    <div className="flex gap-2">
                      <button 
                        onClick={handleCopyMagicLink}
                        className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold py-2 rounded-lg text-xs flex justify-center items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        {copiedLink ? 'Copied to Clipboard!' : 'Copy Magic Link'}
                      </button>

                      <a 
                        href={`https://wa.me/?text=${encodeURIComponent(`Hi ${studentInfo.name}, here is your magic access link to the AES Digital Literacy Academy: ${magicLinkUrl}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors"
                      >
                        Send via WhatsApp
                      </a>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black py-3.5 rounded-xl uppercase tracking-wider text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    Enter Full Academy Course <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Certificate Modal */}
        {showCertificateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl border-4 border-yellow-400 relative">
              <button 
                onClick={() => setShowCertificateModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center border-4 border-blue-900 p-8 rounded-2xl bg-gradient-to-b from-blue-50/50 via-white to-yellow-50/30 relative">
                <div className="inline-block bg-yellow-400 text-blue-950 font-black text-xs px-4 py-1 rounded-full uppercase tracking-widest mb-4">
                  Official Certificate of Completion
                </div>
                
                <h2 className="text-3xl font-black text-blue-950 font-serif mb-1">Africa Entrepreneurship School</h2>
                <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-6">Digital Literacy Academy</p>

                <p className="text-sm text-slate-600 italic mb-2">This is to certify that</p>
                <h3 className="text-2xl font-bold text-blue-900 border-b-2 border-yellow-400 inline-block px-6 py-1 mb-4">
                  {studentInfo.name || 'John Doe'}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
                  has successfully mastered all core training modules in AI Productivity, Social Media Automation, Canva Graphic Design, and Business Analytics.
                </p>

                <div className="flex justify-between items-end pt-6 border-t border-slate-200 text-left">
                  <div>
                    <p className="text-xs text-slate-400">Date Issued</p>
                    <p className="text-sm font-bold text-slate-800">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-yellow-400 text-blue-900 rounded-full flex items-center justify-center font-bold mx-auto mb-1 shadow">
                      <Award className="w-7 h-7" />
                    </div>
                    <p className="text-[10px] font-bold text-blue-900 uppercase tracking-widest">AES Verified</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Certificate ID</p>
                    <p className="text-sm font-bold text-slate-800">DLA-2026-8942</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button 
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-2 text-sm cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
                <button 
                  onClick={() => { alert('Certificate downloaded as PDF!'); setShowCertificateModal(false); }}
                  className="px-6 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold flex items-center gap-2 text-sm cursor-pointer shadow-md"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  };

  // --- HOME RENDERER ---
  const renderHome = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      
      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/233557718472"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 bg-[#25D366] text-white p-3 sm:p-4 rounded-full shadow-2xl hover:scale-110 hover:shadow-[#25D366]/50 transition-all duration-300 z-[100] flex items-center justify-center group"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 sm:w-8 sm:h-8 fill-current">
          <path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.06-.297-.15-1.265-.462-2.411-1.485-.893-.798-1.495-1.786-1.67-2.083-.175-.295-.018-.456.132-.604.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.673-1.62-.922-2.218-.239-.584-.487-.504-.674-.513-.173-.008-.371-.01-.571-.01-.198 0-.523.074-.796.372-.274.296-1.045 1.016-1.045 2.479 0 1.462 1.069 2.876 1.218 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.767-.722 2.016-1.422.249-.701.249-1.299.175-1.422-.074-.125-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* Dynamic Navigation */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md py-1' : 'bg-white/95 backdrop-blur-sm py-3 border-b border-slate-200/50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <a href="#" onClick={(e) => scrollToSection(e, 'top')} className="flex-shrink-0 flex items-center gap-2">
                <div className="font-extrabold text-3xl tracking-tight flex">
                  <span className="text-yellow-500">D</span><span className="text-yellow-500">L</span><span className="text-yellow-500">A</span>
                </div>
                <div className="hidden sm:block ml-3 border-l-2 border-slate-200 pl-3">
                  <span className="block text-[10px] sm:text-xs font-bold text-blue-900 leading-tight tracking-wider uppercase">Africa Entrepreneurship</span>
                  <span className="block text-[10px] sm:text-xs font-bold text-blue-900 leading-tight tracking-wider uppercase">School</span>
                </div>
              </a>
            </div>
            
            <div className="hidden md:flex sm:items-center sm:space-x-6 lg:space-x-8">
              <a href="#about" onClick={(e) => scrollToSection(e, 'about')} className="text-slate-600 hover:text-blue-800 px-3 py-2 text-sm font-medium transition-colors">About</a>
              <a href="#curriculum" onClick={(e) => scrollToSection(e, 'curriculum')} className="text-slate-600 hover:text-blue-800 px-3 py-2 text-sm font-medium transition-colors">Curriculum</a>
              <a href="#gallery" onClick={(e) => scrollToSection(e, 'gallery')} className="text-slate-600 hover:text-blue-800 px-3 py-2 text-sm font-medium transition-colors">Gallery</a>
              
              {/* JAC Page Link */}
              <button 
                onClick={() => setView('jac')}
                className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white font-extrabold text-xs tracking-wider uppercase border border-yellow-400/80 shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 group cursor-pointer"
              >
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 bg-clip-text text-transparent group-hover:text-yellow-300">JAC</span>
              </button>

              <button onClick={() => setView('dashboard')} className="text-blue-900 border-b-2 border-yellow-400 hover:text-yellow-600 font-bold text-sm px-3 py-2 transition-colors cursor-pointer flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-500" /> LMS Portal
              </button>
              <a href="#apply" onClick={(e) => scrollToSection(e, 'apply')} className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 px-5 lg:px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm transform hover:-translate-y-0.5">Join the Academy</a>
            </div>

            <div className="flex items-center md:hidden">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-500 hover:text-slate-700 p-2 cursor-pointer">
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-2xl">
            <div className="px-4 pt-2 pb-6 space-y-1 sm:px-3">
              <a href="#about" onClick={(e) => scrollToSection(e, 'about')} className="block px-3 py-3 text-base font-medium text-slate-700 hover:text-blue-800 hover:bg-slate-50 rounded-md">About</a>
              <a href="#curriculum" onClick={(e) => scrollToSection(e, 'curriculum')} className="block px-3 py-3 text-base font-medium text-slate-700 hover:text-blue-800 hover:bg-slate-50 rounded-md">Curriculum</a>
              <a href="#gallery" onClick={(e) => scrollToSection(e, 'gallery')} className="block px-3 py-3 text-base font-medium text-slate-700 hover:text-blue-800 hover:bg-slate-50 rounded-md">Gallery</a>
              <button 
                onClick={() => { setView('jac'); setIsMobileMenuOpen(false); }}
                className="flex items-center justify-between w-full px-3 py-3 text-base font-bold text-blue-900 bg-blue-50 border border-blue-100 rounded-md text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-pulse"></span>
                  JAC Initiative
                </span>
                <ArrowRight className="w-4 h-4 text-blue-800" />
              </button>
              <button onClick={() => setView('dashboard')} className="block w-full text-left px-3 py-3 text-base font-bold text-blue-900 bg-yellow-50 hover:text-yellow-700 rounded-md">Enter LMS Portal</button>
              <a href="#apply" onClick={(e) => scrollToSection(e, 'apply')} className="block px-3 py-3 mt-4 text-center text-base font-bold text-blue-900 bg-yellow-400 hover:bg-yellow-500 rounded-lg shadow-sm">Join the Academy</a>
            </div>
          </div>
        )}
      </nav>

      <div id="top" className="h-16"></div>

      {/* Hero Section */}
      <div className="relative bg-blue-950 overflow-hidden min-h-[650px] flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="/gdrive/img_1.jpg" 
            alt="Instructor teaching" 
            className="w-full h-full object-cover object-center opacity-85" 
            onError={handleImageError} 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/80 to-blue-950/40"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 lg:py-24">
          <div className="text-center md:text-left md:max-w-3xl bg-slate-900/50 backdrop-blur-xl border border-white/20 p-8 sm:p-12 rounded-3xl shadow-2xl backdrop-saturate-150">
            <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-yellow-400/20 text-yellow-300 text-xs sm:text-sm font-bold mb-6 tracking-wider uppercase border border-yellow-400/40 backdrop-blur-md shadow-sm">
              <Sparkles className="w-4 h-4 text-yellow-400" /> Digital Literacy Academy
            </div>
            <h1 className="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl leading-tight">
              <span className="block">Empowering</span>
              <span className="block text-yellow-400 drop-shadow-lg">Entrepreneurs</span>
              <span className="block text-2xl sm:text-3xl md:text-4xl mt-3 text-blue-100 font-medium tracking-normal">for the Digital Economy</span>
            </h1>
            <p className="mt-6 text-base text-blue-100/90 sm:text-lg md:text-xl max-w-2xl mx-auto md:mx-0 leading-relaxed">
              A practical, hands-on academy designed by the Africa Entrepreneurship School to help MSMEs master digital tools, build their brand, and grow faster.
            </p>
            
            <div className="mt-8 flex flex-wrap gap-3 justify-center md:justify-start">
              <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-white/10 border border-white/20 text-white backdrop-blur-md shadow-sm"><Users className="w-4 h-4 mr-2 text-yellow-400" /> MSMEs & Startups</span>
              <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-white/10 border border-white/20 text-white backdrop-blur-md shadow-sm"><BookOpen className="w-4 h-4 mr-2 text-yellow-400" /> Practical Training</span>
              <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-yellow-400/20 border border-yellow-400/40 text-yellow-300 backdrop-blur-md shadow-sm"><Sparkles className="w-4 h-4 mr-2 text-yellow-400" /> Gemini AI Mentor Included</span>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row sm:justify-center md:justify-start gap-4">
              <a href="#apply" onClick={(e) => scrollToSection(e, 'apply')} className="flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-full text-blue-950 bg-yellow-400 hover:bg-yellow-300 transition-all duration-200 uppercase tracking-wide shadow-xl shadow-yellow-500/20 transform hover:-translate-y-1">
                Join the Academy <ArrowRight className="ml-2 w-5 h-5" />
              </a>
              <button onClick={() => setView('dashboard')} className="flex items-center justify-center px-8 py-4 border-2 border-white/40 text-base font-bold rounded-full text-white bg-white/10 hover:bg-white/20 hover:border-white transition-all duration-200 backdrop-blur-md cursor-pointer">
                Enter LMS Portal
              </button>
            </div>
          </div>
        </div>
      </div>



      {/* About Section */}
      <div id="about" className="py-16 bg-white overflow-hidden scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <div className="mb-12 lg:mb-0 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/3] border-4 border-yellow-400 transform hover:scale-[1.02] transition-transform duration-500">
                <img 
                  src="/gdrive/user_upload_3.jpg" 
                  alt="DLA Team members" 
                  className="w-full h-full object-cover object-top" 
                  onError={handleImageError} 
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-blue-900 p-6 rounded-2xl shadow-xl hidden md:block border border-blue-700 animate-[bounce_3s_infinite]">
                <p className="text-yellow-400 font-extrabold text-2xl uppercase">Bridging the</p>
                <p className="text-yellow-400 font-extrabold text-2xl uppercase">Digital Divide</p>
              </div>
            </div>
            <div>
              <h2 className="text-base text-yellow-500 font-bold tracking-wide uppercase mb-2">About The Academy</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-blue-900 sm:text-4xl mb-6">Built for the Backbone of Our Economy</p>
              <p className="text-lg text-slate-600 mb-6">Launched by the <strong>Africa Entrepreneurship School</strong>, the Digital Literacy Academy (DLA) is a specialized initiative focused on grassroots economic empowerment. </p>
              <p className="text-lg text-slate-600 mb-8">We provide hands-on, practical training designed specifically for those who need it most:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {['Entrepreneurs', 'MSMEs (Micro, Small, Medium Enterprises)', 'Local Business Owners', 'Startups Ready to Scale'].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 bg-slate-50 p-3 rounded-lg border border-slate-100 hover:bg-yellow-50 hover:border-yellow-200 transition-colors">
                    <CheckCircle2 className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                    <span className="text-slate-700 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum & Benefits */}
      <div id="curriculum" className="py-16 bg-blue-900 text-white relative scroll-mt-16">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-800 opacity-30 rounded-bl-full pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="mb-10">
                <h2 className="text-sm text-yellow-400 font-bold tracking-widest uppercase mb-2">Our Core Modules</h2>
                <p className="text-3xl leading-8 font-extrabold tracking-tight sm:text-4xl">What You Will Learn</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                {curriculum.map((item, index) => (
                  <div key={index} className="bg-blue-800/60 border border-blue-700 rounded-2xl p-6 hover:bg-blue-800 hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-blue-950/50 cursor-default">
                    <div className="w-14 h-14 bg-yellow-400 rounded-xl flex items-center justify-center mb-6 shadow-sm">{item.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                    <p className="text-blue-100 text-sm leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div id="benefits" className="lg:col-span-5 lg:pl-8 scroll-mt-24">
              <div className="mb-10 lg:mt-0 mt-8">
                <h2 className="text-sm text-yellow-400 font-bold tracking-widest uppercase mb-2">Why Join DLA?</h2>
                <p className="text-3xl leading-8 font-extrabold tracking-tight sm:text-4xl">Benefits for Your Business</p>
              </div>
              <div className="space-y-6 bg-blue-950/40 p-8 rounded-3xl border border-blue-800 hover:border-yellow-400/30 transition-colors duration-500">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start group">
                    <div className="flex-shrink-0 mr-4 mt-1 bg-blue-800 p-2.5 rounded-full border border-blue-700 group-hover:bg-yellow-400 group-hover:border-yellow-500 transition-colors">
                      <span className="group-hover:text-blue-900 transition-colors block text-yellow-400">
                        {React.cloneElement(benefit.icon, { className: 'w-6 h-6 text-inherit' })}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{benefit.title}</h3>
                      <p className="text-blue-200 text-sm">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div id="testimonials" className="py-20 bg-slate-50 scroll-mt-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-yellow-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-sm text-blue-600 font-bold tracking-widest uppercase">Success Stories</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-blue-900 sm:text-4xl">Don't Just Take Our Word For It</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-200 transition-all relative group">
                <div className="absolute -top-5 right-8 bg-yellow-400 w-10 h-10 rounded-full flex items-center justify-center shadow-md transform group-hover:scale-110 transition-transform">
                  <Quote className="w-5 h-5 text-blue-900 fill-current" />
                </div>
                <div className="flex space-x-1 mb-6">{[1, 2, 3, 4, 5].map((star) => (<Star key={star} className="w-5 h-5 text-yellow-400 fill-current" />))}</div>
                <p className="text-slate-700 italic mb-8 leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center pt-6 border-t border-slate-100">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4"><UserCircle className="w-8 h-8 text-blue-800" /></div>
                  <div>
                    <h4 className="font-bold text-blue-900">{testimonial.name}</h4>
                    <p className="text-sm text-slate-500 font-medium">{testimonial.business}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enhanced Interactive Gallery Section */}
      <div id="gallery" className="py-24 bg-slate-900 text-white relative overflow-hidden scroll-mt-16 border-t border-slate-800">
        {/* Subtle background glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-yellow-400/20 text-yellow-300 text-xs font-bold uppercase tracking-wider border border-yellow-400/40 mb-4 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-yellow-400" /> Inside The Academy
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">Real Hands-On Experience</h2>
            <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-300 mx-auto">
              Explore authentic moments from our Digital Literacy Academy cohorts, workshops, and 1-on-1 mentorship sessions across Africa.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mb-12">
            {[
              { id: 'all', label: 'All Moments' },
              { id: 'training', label: 'Classroom & Training' },
              { id: 'graduates', label: 'Graduates & Team' },
              { id: 'mentorship', label: '1-on-1 Mentorship' },
              { id: 'workshops', label: 'Practical Workshops' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-yellow-400 text-blue-950 shadow-lg shadow-yellow-400/20 font-black scale-105'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white border border-white/10 backdrop-blur-md'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredGalleryImages.map((img, index) => (
              <div 
                key={index} 
                onClick={() => setLightboxIndex(index)}
                className="group relative rounded-3xl overflow-hidden aspect-[4/3] bg-slate-800 border border-slate-700/80 shadow-xl cursor-pointer transform hover:-translate-y-1.5 transition-all duration-500"
              >
                <img 
                  src={img.url} 
                  alt={img.title} 
                  loading="lazy" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  onError={handleImageError} 
                />
                
                {/* Category Tag Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/60 text-yellow-300 border border-yellow-400/40 backdrop-blur-md shadow-md">
                    {img.tag}
                  </span>
                </div>

                {/* Hover Glassmorphic Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-5 backdrop-blur-[2px]">
                  <div className="flex justify-end">
                    <div className="p-2 bg-yellow-400 text-blue-950 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-white font-black text-base drop-shadow-md leading-snug mb-1">{img.title}</h4>
                    <p className="text-yellow-400 text-xs font-bold flex items-center gap-1">
                      <span>Click to expand</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxIndex !== null && filteredGalleryImages[lightboxIndex] && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
          {/* Close Button */}
          <button 
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 z-50 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all border border-white/20 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-7 h-7" />
          </button>

          {/* Navigation Controls */}
          <button 
            onClick={() => setLightboxIndex((prev) => (prev - 1 + filteredGalleryImages.length) % filteredGalleryImages.length)}
            className="absolute left-4 sm:left-8 z-50 p-3 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white rounded-full transition-all border border-white/20 cursor-pointer backdrop-blur-md"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button 
            onClick={() => setLightboxIndex((prev) => (prev + 1) % filteredGalleryImages.length)}
            className="absolute right-4 sm:right-8 z-50 p-3 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white rounded-full transition-all border border-white/20 cursor-pointer backdrop-blur-md"
            aria-label="Next photo"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          {/* Main Content Container */}
          <div className="max-w-5xl w-full max-h-[85vh] flex flex-col items-center justify-center relative z-10">
            <div className="relative rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900 max-h-[70vh]">
              <img 
                src={filteredGalleryImages[lightboxIndex].url} 
                alt={filteredGalleryImages[lightboxIndex].title} 
                className="max-h-[70vh] w-auto max-w-full object-contain mx-auto"
                onError={handleImageError}
              />
            </div>

            {/* Photo Info Bar */}
            <div className="mt-6 text-center max-w-xl">
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="px-3 py-1 bg-yellow-400 text-blue-950 font-black text-xs uppercase tracking-wider rounded-full">
                  {filteredGalleryImages[lightboxIndex].tag}
                </span>
                <span className="text-slate-400 text-xs font-bold">
                  Photo {lightboxIndex + 1} of {filteredGalleryImages.length}
                </span>
              </div>
              <h3 className="text-2xl font-black text-white">{filteredGalleryImages[lightboxIndex].title}</h3>
            </div>
          </div>
        </div>
      )}

      {/* FAQ */}
      <div id="faq" className="py-20 bg-blue-50 border-t border-slate-200 scroll-mt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-blue-900 sm:text-4xl">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className={`bg-white border rounded-xl overflow-hidden transition-all duration-300 ${activeFaq === index ? 'border-blue-400 shadow-md' : 'border-slate-200 hover:border-blue-200'}`}>
                <button className="w-full px-6 py-4 text-left flex justify-between items-center cursor-pointer" onClick={() => toggleFaq(index)}>
                  <span className="font-bold text-slate-900 pr-4">{faq.question}</span>
                  {activeFaq === index ? <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />}
                </button>
                <div className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${activeFaq === index ? 'max-h-48 pb-5 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <p className="text-slate-600 leading-relaxed pt-2 border-t border-slate-100">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Application Form */}
      <div id="apply" className="relative bg-slate-900 py-16 sm:py-24 border-t border-slate-800 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-blue-900 rounded-[2rem] shadow-2xl overflow-hidden lg:grid lg:grid-cols-2 lg:gap-4 relative border border-blue-800">
            <div className="pt-10 pb-12 px-6 sm:pt-16 sm:px-16 lg:py-16 lg:pr-0 xl:py-20 xl:px-20 relative z-10">
              <div className="lg:self-center">
                <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-yellow-400 text-blue-900 mb-6 uppercase tracking-wider">Limited Seats Available!</div>
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready to digitize your business?</h2>
                <p className="mt-4 text-lg leading-6 text-blue-100 mb-8">Join our next cohort of entrepreneurs.</p>
                <div className="bg-blue-950/60 p-6 rounded-2xl border border-blue-800">
                  <h4 className="text-yellow-400 font-bold uppercase tracking-wider mb-4 text-sm">Contact Us Directly:</h4>
                  <div className="space-y-4">
                    {['055 771 8472', '020 535 8063', '054 679 2557'].map((num, i) => (
                      <div key={i} className="flex items-center text-xl text-white font-bold hover:text-yellow-400 transition-colors group">
                        <Phone className="h-6 w-6 mr-3 text-yellow-400 group-hover:scale-110" /> <a href={`tel:+233${num.replace(/\s/g, '').substring(1)}`}>{num}</a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 sm:p-10 lg:p-16 flex items-center justify-center relative z-10">
              {formStatus === 'success' ? (
                <div className="w-full max-w-sm text-center py-10 animate-in fade-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 className="w-10 h-10 text-green-500" /></div>
                  <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Application Received!</h3>
                  <p className="text-slate-600">Thank you! We have received your details and will contact you shortly.</p>
                </div>
              ) : (
                <form className="w-full max-w-sm" onSubmit={handleFormSubmit}>
                  <h3 className="text-2xl font-extrabold text-blue-900 mb-2 uppercase">Apply for Next Cohort</h3>
                  <p className="text-sm text-slate-500 mb-6 font-medium">Fill out the form below to register your interest.</p>
                  <div className="space-y-5">
                    <div>
                      <label htmlFor="name" className="block text-sm font-bold text-slate-700">Full Name *</label>
                      <input type="text" id="name" required value={formData.name} onChange={handleInputChange} disabled={formStatus === 'loading'} className="mt-1 block w-full rounded-lg border-slate-300 p-3 border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="e.g. Kwame Mensah" />
                    </div>
                    <div>
                      <label htmlFor="business" className="block text-sm font-bold text-slate-700">Business Name</label>
                      <input type="text" id="business" value={formData.business} onChange={handleInputChange} disabled={formStatus === 'loading'} className="mt-1 block w-full rounded-lg border-slate-300 p-3 border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="e.g. Mensah Retail Ltd." />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-bold text-slate-700">Phone Number *</label>
                      <input type="tel" id="phone" required value={formData.phone} onChange={handleInputChange} disabled={formStatus === 'loading'} className="mt-1 block w-full rounded-lg border-slate-300 p-3 border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-yellow-400 focus:outline-none" placeholder="e.g. 050 000 0000" />
                    </div>
                    <button type="submit" disabled={formStatus === 'loading'} className="w-full flex justify-center items-center py-4 px-4 rounded-lg shadow-md text-base font-extrabold text-blue-900 bg-yellow-400 hover:bg-yellow-500 mt-4 uppercase tracking-wide cursor-pointer transition-all">
                      {formStatus === 'loading' ? <><Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-900" /> Processing...</> : 'Submit Application'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950 pt-16 pb-8 border-t border-slate-900 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-12">
            <div className="md:col-span-5 lg:col-span-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="font-extrabold text-3xl tracking-tight flex bg-white/5 p-2 rounded-lg">
                  <span className="text-yellow-500">D</span><span className="text-yellow-500">L</span><span className="text-yellow-500">A</span>
                </div>
                <div className="ml-3 border-l-2 border-slate-800 pl-3">
                  <span className="block text-[10px] font-bold text-slate-300 leading-tight tracking-wider uppercase">Africa Entrepreneurship</span>
                  <span className="block text-[10px] font-bold text-slate-300 leading-tight tracking-wider uppercase">School</span>
                </div>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">Empowering MSMEs and informal businesses with essential digital tools.</p>
              <div className="flex space-x-4">
                <a href="#" className="text-slate-500 hover:text-yellow-400"><FacebookIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><InstagramIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><TwitterIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><LinkedinIcon className="w-5 h-5" /></a>
              </div>
            </div>
            <div className="md:col-span-3 lg:col-span-4 md:pl-8">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h3>
              <ul className="space-y-3 text-sm">
                <li><a href="#about" onClick={(e) => scrollToSection(e, 'about')} className="hover:text-yellow-400">About the Academy</a></li>
                <li><a href="#curriculum" onClick={(e) => scrollToSection(e, 'curriculum')} className="hover:text-yellow-400">Our Curriculum</a></li>
                <li><a href="#testimonials" onClick={(e) => scrollToSection(e, 'testimonials')} className="hover:text-yellow-400">Success Stories</a></li>
                <li><a href="#faq" onClick={(e) => scrollToSection(e, 'faq')} className="hover:text-yellow-400">FAQ</a></li>
              </ul>
            </div>
            <div className="md:col-span-4 lg:col-span-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Us</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start">
                  <Phone className="w-4 h-4 mr-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <span className="flex flex-col">
                    <a href="tel:+233557718472" className="hover:text-yellow-400">055 771 8472</a>
                    <a href="tel:+233205358063" className="hover:text-yellow-400">020 535 8063</a>
                  </span>
                </li>
                <li className="flex items-center pt-2">
                  <Mail className="w-4 h-4 mr-3 text-yellow-400 flex-shrink-0" />
                  <a href="mailto:info@africaentrepreneurshipschool.com" className="hover:text-yellow-400 truncate">info@africaentrepreneurshipschool.com</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
            <p className="mb-4 md:mb-0">&copy; {new Date().getFullYear()} Africa Entrepreneurship School. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );

  // --- JAC PAGE RENDERER ---
  const renderJacPage = () => (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/233557718472"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 bg-[#25D366] text-white p-3 sm:p-4 rounded-full shadow-2xl hover:scale-110 hover:shadow-[#25D366]/50 transition-all duration-300 z-[100] flex items-center justify-center group"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 sm:w-8 sm:h-8 fill-current">
          <path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.06-.297-.15-1.265-.462-2.411-1.485-.893-.798-1.495-1.786-1.67-2.083-.175-.295-.018-.456.132-.604.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.673-1.62-.922-2.218-.239-.584-.487-.504-.674-.513-.173-.008-.371-.01-.571-.01-.198 0-.523.074-.796.372-.274.296-1.045 1.016-1.045 2.479 0 1.462 1.069 2.876 1.218 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.767-.722 2.016-1.422.249-.701.249-1.299.175-1.422-.074-.125-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* Navigation Header */}
      <nav className="fixed w-full top-0 z-50 bg-white/95 backdrop-blur-md py-3 border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <button onClick={() => setView('home')} className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
                <div className="font-extrabold text-3xl tracking-tight flex">
                  <span className="text-yellow-500">D</span><span className="text-yellow-500">L</span><span className="text-yellow-500">A</span>
                </div>
                <div className="hidden sm:block ml-3 border-l-2 border-slate-200 pl-3">
                  <span className="block text-[10px] sm:text-xs font-bold text-blue-900 leading-tight tracking-wider uppercase">Africa Entrepreneurship</span>
                  <span className="block text-[10px] sm:text-xs font-bold text-blue-900 leading-tight tracking-wider uppercase">School</span>
                </div>
              </button>
            </div>
            
            <div className="hidden md:flex sm:items-center sm:space-x-6 lg:space-x-8">
              <button onClick={() => setView('home')} className="text-slate-600 hover:text-blue-800 px-3 py-2 text-sm font-medium transition-colors cursor-pointer">Main Website</button>
              <button onClick={() => setView('dashboard')} className="text-slate-600 hover:text-blue-800 px-3 py-2 text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-500" /> LMS Portal
              </button>
              
              <button onClick={() => setView('jac')} className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-900 text-yellow-400 font-extrabold text-xs tracking-wider uppercase border border-yellow-400 shadow-sm cursor-pointer">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                JAC Page
              </button>

              <a 
                href="https://aes-jac.vercel.app/" 
                target="_self"
                className="bg-yellow-400 hover:bg-yellow-500 text-blue-950 px-5 lg:px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-md transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                Access JAC <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="flex items-center md:hidden">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-500 hover:text-slate-700 p-2 cursor-pointer">
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-2xl">
            <div className="px-4 pt-2 pb-6 space-y-2 sm:px-3">
              <button onClick={() => { setView('home'); setIsMobileMenuOpen(false); }} className="block w-full text-left px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-50 rounded-md">Main Website</button>
              <button onClick={() => { setView('dashboard'); setIsMobileMenuOpen(false); }} className="block w-full text-left px-3 py-3 text-base font-bold text-blue-900 bg-yellow-50 rounded-md">LMS Portal</button>
              <a 
                href="https://aes-jac.vercel.app/" 
                target="_self"
                className="block w-full text-center px-3 py-3 text-base font-extrabold text-blue-950 bg-yellow-400 rounded-lg shadow-sm"
              >
                Access JAC Portal
              </a>
            </div>
          </div>
        )}
      </nav>

      <div className="h-20"></div>

      {/* Hero Section for JAC */}
      <div className="relative bg-blue-950 overflow-hidden py-16 lg:py-24">
        <div className="absolute inset-0 z-0">
          <img 
            src="/gdrive/user_upload_1.jpg" 
            alt="JAC Initiative Training" 
            className="w-full h-full object-cover opacity-80"
            onError={handleImageError}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/75 to-blue-950/40"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900/50 backdrop-blur-xl border border-white/20 p-8 sm:p-14 rounded-3xl shadow-2xl text-center backdrop-saturate-150">
            <span className="inline-flex items-center gap-2 py-1.5 px-5 rounded-full bg-yellow-400/20 text-yellow-300 text-xs sm:text-sm font-black mb-6 tracking-wider uppercase border border-yellow-400/50 backdrop-blur-md shadow-md animate-pulse">
              <Sparkles className="w-4 h-4 text-yellow-400" /> The Just-A-Call Initiative
            </span>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight mb-6">
              <span className="block text-white">JAC</span>
              <span className="block text-yellow-400 drop-shadow-lg text-2xl sm:text-4xl md:text-5xl mt-2">The Just-A-Call Initiative</span>
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-blue-100 font-medium max-w-3xl mx-auto leading-relaxed mb-10">
              Empowering MSMEs in Ghana and across Africa to master their financial records. We provide the tools to simplify bookkeeping, gain actionable insights, and drive sustainable growth.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
              <a 
                href="https://aes-jac.vercel.app/" 
                target="_self"
                className="flex items-center justify-center gap-3 px-8 py-4 text-lg font-black rounded-full text-blue-950 bg-yellow-400 hover:bg-yellow-300 transition-all duration-200 shadow-xl shadow-yellow-500/20 transform hover:-translate-y-1 uppercase tracking-wide cursor-pointer"
              >
                Access JAC <ExternalLink className="w-5 h-5" />
              </a>
              <button 
                onClick={() => setView('home')}
                className="flex items-center justify-center gap-2 px-8 py-4 text-base font-bold rounded-full text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-md transition-all cursor-pointer"
              >
                Back to Main Website
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pillars / Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-2">Core Pillars of JAC</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-blue-900">Why MSMEs Choose Just-A-Call</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-yellow-400 transition-all hover:shadow-xl group">
              <div className="w-14 h-14 bg-yellow-400 text-blue-950 rounded-2xl flex items-center justify-center mb-6 font-bold shadow-md group-hover:scale-110 transition-transform">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">Simplified Bookkeeping</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Streamline daily income, expenses, and transaction logs without requiring complex accounting software or prior bookkeeping experience.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-yellow-400 transition-all hover:shadow-xl group">
              <div className="w-14 h-14 bg-blue-900 text-yellow-400 rounded-2xl flex items-center justify-center mb-6 font-bold shadow-md group-hover:scale-110 transition-transform">
                <BarChart2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">Actionable Financial Insights</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Transform raw sales data into clear profit margin reports, cash flow trends, and financial visibility to make smarter growth decisions.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-yellow-400 transition-all hover:shadow-xl group">
              <div className="w-14 h-14 bg-green-600 text-white rounded-2xl flex items-center justify-center mb-6 font-bold shadow-md group-hover:scale-110 transition-transform">
                <TrendingUp className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">Sustainable MSME Growth</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Prepare your business for formal credit readiness, bank funding, investment opportunities, and long-term economic resilience.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Callout Banner */}
      <div className="py-16 bg-blue-950 text-white border-t border-blue-900 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center px-4 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Ready to Master Your Financial Records?</h2>
          <p className="text-blue-200 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            Join entrepreneurs across Ghana and Africa using the JAC initiative to simplify bookkeeping and accelerate business success.
          </p>
          <a 
            href="https://aes-jac.vercel.app/" 
            target="_self"
            className="inline-flex items-center gap-3 px-10 py-4 text-lg font-black rounded-full text-blue-950 bg-yellow-400 hover:bg-yellow-300 transition-all shadow-xl uppercase tracking-wider cursor-pointer transform hover:scale-105"
          >
            Access JAC Now <ExternalLink className="w-5 h-5" />
          </a>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950 pt-16 pb-8 border-t border-slate-900 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-12">
            <div className="md:col-span-5 lg:col-span-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="font-extrabold text-3xl tracking-tight flex bg-white/5 p-2 rounded-lg">
                  <span className="text-yellow-500">D</span><span className="text-yellow-500">L</span><span className="text-yellow-500">A</span>
                </div>
                <div className="ml-3 border-l-2 border-slate-800 pl-3">
                  <span className="block text-[10px] font-bold text-slate-300 leading-tight tracking-wider uppercase">Africa Entrepreneurship</span>
                  <span className="block text-[10px] font-bold text-slate-300 leading-tight tracking-wider uppercase">School</span>
                </div>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">Empowering MSMEs and informal businesses with essential digital tools.</p>
              <div className="flex space-x-4">
                <a href="#" className="text-slate-500 hover:text-yellow-400"><FacebookIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><InstagramIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><TwitterIcon className="w-5 h-5" /></a>
                <a href="#" className="text-slate-500 hover:text-yellow-400"><LinkedinIcon className="w-5 h-5" /></a>
              </div>
            </div>
            <div className="md:col-span-3 lg:col-span-4 md:pl-8">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Quick Links</h3>
              <ul className="space-y-3 text-sm">
                <li><button onClick={() => setView('home')} className="hover:text-yellow-400 cursor-pointer">Main Website</button></li>
                <li><button onClick={() => setView('dashboard')} className="hover:text-yellow-400 cursor-pointer">LMS Portal</button></li>
                <li><button onClick={() => setView('jac')} className="hover:text-yellow-400 cursor-pointer">JAC Initiative</button></li>
              </ul>
            </div>
            <div className="md:col-span-4 lg:col-span-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Us</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start">
                  <Phone className="w-4 h-4 mr-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <span className="flex flex-col">
                    <a href="tel:+233557718472" className="hover:text-yellow-400">055 771 8472</a>
                    <a href="tel:+233205358063" className="hover:text-yellow-400">020 535 8063</a>
                  </span>
                </li>
                <li className="flex items-center pt-2">
                  <Mail className="w-4 h-4 mr-3 text-yellow-400 flex-shrink-0" />
                  <a href="mailto:info@africaentrepreneurshipschool.com" className="hover:text-yellow-400 truncate">info@africaentrepreneurshipschool.com</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
            <p className="mb-4 md:mb-0">&copy; {new Date().getFullYear()} Africa Entrepreneurship School. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );

  const renderView = () => {
    if (view === 'dashboard') return <Dashboard />;
    if (view === 'jac') return renderJacPage();
    return renderHome();
  };

  return (
    <>
      {renderView()}
      {/* AI Business Mentor Widget accessible across all pages */}
      <AIBusinessMentor />
    </>
  );
};

export default App;
