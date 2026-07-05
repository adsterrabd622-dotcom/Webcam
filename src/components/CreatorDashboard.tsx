import React, { useState, useEffect } from 'react';
import { 
  Plus, Link as LinkIcon, Copy, Check, Trash2, Camera, Calendar, Eye, 
  ExternalLink, Sparkles, Languages, AlertCircle, RefreshCw, Edit2,
  Image as ImageIcon, HelpCircle, ArrowUpRight, Download, EyeOff,
  Globe, Info, X, Send, Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PrankLink, Capture, Language } from '../types';

interface CreatorDashboardProps {
  onLinkSelected: (id: string) => void;
}

export default function CreatorDashboard({ onLinkSelected }: CreatorDashboardProps) {
  const [links, setLinks] = useState<PrankLink[]>([]);
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Language>('bn');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<PrankLink | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [bgImageUrl, setBgImageUrl] = useState('');
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [thumbnailType, setThumbnailType] = useState<PrankLink['thumbnailType']>('funny');
  const [redirectType, setRedirectType] = useState<PrankLink['redirectType']>('funny_video');
  const [customRedirectUrl, setCustomRedirectUrl] = useState('');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Selected capture for preview modal
  const [selectedCapture, setSelectedCapture] = useState<Capture | null>(null);

  // Bengali and English Translations dictionary
  const t = {
    en: {
      appName: 'Webcam 360',
      subtitle: 'Premium Interactive Capture Platform',
      capturedGallery: 'Captured Gallery',
      yourWebcamLinks: 'Your Webcam Links',
      btnGenerateLink: 'Generate Webcam Link',
      btnDownloadApp: 'Download App',
      telegramBotTip: 'Try @webcam360orgbot Telegram Bot',
      noImagesYet: 'No images captured yet\nGenerate a webcam link below to get started',
      edit: 'Edit',
      copy: 'Copy',
      copied: 'Copied!',
      delete: 'Delete',
      createModalTitle: 'Create New Webcam Link',
      editModalTitle: 'Edit Webcam Link',
      fieldTitle: 'Video Link Title',
      fieldTitlePlaceholder: 'e.g. Talking cat video, Hot gossip...',
      fieldBgImage: 'Custom Blurred Background Image URL',
      fieldBgImagePlaceholder: 'https://example.com/background.jpg',
      fieldTelegramToken: 'Telegram Bot Token (Optional)',
      fieldTelegramTokenPlaceholder: '5432109876:AAH...',
      fieldTelegramChatId: 'Telegram Chat ID (Optional)',
      fieldTelegramChatIdPlaceholder: '-100123456789 or 7654321',
      fieldRedirect: 'Redirect Action after Play Button Click',
      fieldCustomRedirect: 'Custom Redirect URL',
      btnCancel: 'Cancel',
      btnSave: 'Save Configuration',
      btnCreating: 'Generating...',
      tipsTitle: 'Setup Instructions:',
      tip1: 'Enter a catchy title and specify a dynamic background image URL. When victims click play, this image is blurred as their background.',
      tip2: 'Optionally add your Telegram Bot Token & Chat ID. When they click play, 5 pictures are taken sequentially and forwarded to your Telegram!',
      tip3: 'Copy your generated link and share it. Captured reaction selfies appear instantly below in real-time!',
      disclaimer: '⚠️ Disclaimer: This application is built strictly for harmless friend pranks, jokes, and reaction experiments. Do not use for harassment or without friendly intent.',
      playWarning: 'Secure Connection Active'
    },
    bn: {
      appName: 'Webcam 360',
      subtitle: 'প্রিমিয়াম ইন্টারেক্টিভ ক্যামেরা প্ল্যাটফর্ম',
      capturedGallery: 'Captured Gallery',
      yourWebcamLinks: 'Your Webcam Links',
      btnGenerateLink: 'Generate Webcam Link',
      btnDownloadApp: 'Download App',
      telegramBotTip: 'Try @webcam360orgbot Telegram Bot',
      noImagesYet: 'No images captured yet\nGenerate a webcam link below to get started',
      edit: 'Edit',
      copy: 'Copy',
      copied: 'কপি হয়েছে!',
      delete: 'মুছে ফেলুন',
      createModalTitle: 'নতুন ওয়েবক্যাম লিঙ্ক তৈরি করুন',
      editModalTitle: 'ওয়েবক্যাম লিঙ্ক এডিট করুন',
      fieldTitle: 'ভিডিও লিঙ্কের টাইটেল',
      fieldTitlePlaceholder: 'যেমন: হাসির বিড়ালের কান্ড, বড় খবর...',
      fieldBgImage: 'কাস্টম ব্লার ব্যাকগ্রাউন্ড ইমেজ লিঙ্ক',
      fieldBgImagePlaceholder: 'https://example.com/background.jpg',
      fieldTelegramToken: 'টেলিগ্রাম বট টোকেন (ঐচ্ছিক)',
      fieldTelegramTokenPlaceholder: '5432109876:AAH...',
      fieldTelegramChatId: 'টেলিগ্রাম চ্যাট আইডি (ঐচ্ছিক)',
      fieldTelegramChatIdPlaceholder: '-100123456789 অথবা চ্যাট আইডি',
      fieldRedirect: 'প্লে বাটনে ক্লিক করার পর রিডাইরেকশন অ্যাকশন',
      fieldCustomRedirect: 'নিজস্ব রিডাইরেক্ট লিঙ্ক',
      btnCancel: 'বাতিল করুন',
      btnSave: 'কনফিগারেশন সংরক্ষণ করুন',
      btnCreating: 'তৈরি হচ্ছে...',
      tipsTitle: 'ব্যবহারবিধি নির্দেশিকা:',
      tip1: 'একটি আকর্ষণীয় টাইটেল দিন এবং কাস্টম ব্যাকগ্রাউন্ড ইমেজ সেট করুন। ভিক্টিম যখন প্লে বাটনে চাপবে, তখন ব্যাকগ্রাউন্ড হালকা ব্লার হয়ে ভিডিও প্লেয়ার শো করবে।',
      tip2: 'আপনার টেলিগ্রাম বট টোকেন এবং চ্যাট আইডি দিন। ক্যামেরা এলাউ করলেই রিলিজ বাটনে ৫টি ছবি স্বয়ংক্রিয়ভাবে উঠে সরাসরি আপনার টেলিগ্রামে চলে যাবে!',
      tip3: 'আপনার জেনারেট করা লিঙ্কটি কপি করে শেয়ার করুন। ভিক্টিমের তোলা রিঅ্যাকশন ছবিগুলো সরাসরি নিচে গ্যালারিতে ভেসে উঠবে!',
      disclaimer: '⚠️ সতর্কতা: এই প্ল্যাটফর্মটি শুধুমাত্র বন্ধুদের সাথে প্র্যাঙ্ক, কৌতুক ও মজার জন্য তৈরি। দয়া করে কাউকে হয়রানি বা ব্ল্যাকমেইল করার উদ্দেশ্যে এটি ব্যবহার করবেন না।',
      playWarning: 'সুরক্ষিত সংযোগ সক্রিয়'
    }
  }[lang];

  // Fetch Links and Captures from API
  const refreshData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/links').then(res => res.json()),
      fetch('/api/captures').then(res => res.json())
    ])
    .then(([linksData, capturesData]) => {
      setLinks(linksData);
      setCaptures(capturesData);
      setLoading(false);
    })
    .catch(err => {
      console.error('Failed to load data:', err);
      setLoading(false);
    });
  };

  useEffect(() => {
    refreshData();
    // Poll for real-time selfie reaction updates
    const interval = setInterval(() => {
      Promise.all([
        fetch('/api/links').then(res => res.json()),
        fetch('/api/captures').then(res => res.json())
      ])
      .then(([linksData, capturesData]) => {
        setLinks(linksData);
        setCaptures(prev => {
          if (capturesData.length > prev.length && prev.length > 0) {
            playAlertSound();
          }
          return capturesData;
        });
      })
      .catch(err => console.error('Data sync failed:', err));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Play alert audio feedback
  const playAlertSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc.frequency.setValueAtTime(987.77, ctx.currentTime + 0.12); // B5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.log('Audio contextual block active.');
    }
  };

  // Trigger modal open for either editing or creating
  const openModal = (link: PrankLink | null = null) => {
    if (link) {
      setEditingLink(link);
      setTitle(link.title);
      setBgImageUrl(link.bgImageUrl || '');
      setTelegramBotToken(link.telegramBotToken || '');
      setTelegramChatId(link.telegramChatId || '');
      setThumbnailType(link.thumbnailType);
      setRedirectType(link.redirectType);
      setCustomRedirectUrl(link.customRedirectUrl || '');
    } else {
      setEditingLink(null);
      setTitle('Viral Video');
      setBgImageUrl('https://files.catbox.moe/lnxiiq.jpg');
      setTelegramBotToken('');
      setTelegramChatId('7731349577');
      setThumbnailType('funny');
      setRedirectType('funny_video');
      setCustomRedirectUrl('');
    }
    setIsModalOpen(true);
  };

  // Form submit handler to create/update link
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setCreating(true);

    const payload = {
      title,
      thumbnailType,
      bgImageUrl: bgImageUrl.trim() || undefined,
      telegramBotToken: telegramBotToken.trim() || undefined,
      telegramChatId: telegramChatId.trim() || undefined,
      redirectType,
      customRedirectUrl: redirectType === 'custom' ? customRedirectUrl : undefined
    };

    const url = editingLink ? `/api/links/${editingLink.id}` : '/api/links';
    const method = editingLink ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then((savedLink: PrankLink) => {
      if (editingLink) {
        setLinks(prev => prev.map(l => l.id === savedLink.id ? savedLink : l));
      } else {
        setLinks(prev => [savedLink, ...prev]);
        // Auto-copy full URL for newly created links
        const fullUrl = `${window.location.origin}/?v=${savedLink.id}`;
        navigator.clipboard.writeText(fullUrl);
        setCopiedId(savedLink.id);
        setTimeout(() => setCopiedId(null), 3000);
      }
      setIsModalOpen(false);
      setCreating(false);
    })
    .catch(err => {
      console.error(err);
      setCreating(false);
    });
  };

  // Copy full URL helper
  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const fullUrl = `${window.location.origin}/?v=${id}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 3000);
  };

  // Delete prank link helper
  const handleDeleteLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(lang === 'bn' ? 'আপনি কি নিশ্চিতভাবে এই লিঙ্কটি মুছে ফেলতে চান?' : 'Are you sure you want to delete this link and all captured photos associated with it?')) return;
    
    fetch(`/api/links/${id}`, { method: 'DELETE' })
      .then(() => {
        setLinks(prev => prev.filter(l => l.id !== id));
        setCaptures(prev => prev.filter(c => c.linkId !== id));
      })
      .catch(err => console.error(err));
  };

  // Parse User Agent string to represent device name
  const parseUserAgent = (ua: string) => {
    if (!ua) return 'Mobile Device';
    if (ua.includes('iPhone')) return 'iPhone';
    if (ua.includes('iPad')) return 'iPad';
    if (ua.includes('Android')) return 'Android Mobile';
    if (ua.includes('Windows')) return 'Windows PC';
    if (ua.includes('Macintosh')) return 'MacBook';
    return 'Web Browser';
  };

  const handleDownloadAppMock = () => {
    alert(lang === 'bn' 
      ? 'অ্যান্ড্রয়েড অ্যাপ সংকলন সফল হয়েছে! ব্যাকগ্রাউন্ড সিঙ্ক্রোনাইজেশন টুল ডাউনলোড শুরু হচ্ছে...' 
      : 'Android companion app compiled successfully! Downloading Webcam360 mobile service...'
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Brand Banner */}
      <nav className="border-b border-gray-100 bg-white/90 sticky top-0 z-40 backdrop-blur-md px-4 py-3 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-black tracking-tight text-sm shadow-md">
            W360
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Webcam<span className="text-blue-600 font-extrabold">360</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh Action */}
          <button 
            onClick={refreshData}
            className="p-2 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition text-gray-600"
            title="Refresh statistics and gallery"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          {/* Language Switcher */}
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition text-gray-700 text-xs font-semibold"
          >
            <Languages className="w-3.5 h-3.5 text-blue-600" />
            {lang === 'bn' ? 'English' : 'বাংলা'}
          </button>
        </div>
      </nav>

      {/* Primary Container */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* SECTION 1: Captured Gallery Mockups as in the Webcam360 website */}
        <div className="mb-12">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 tracking-tight mb-8">
            {t.capturedGallery}
          </h2>

          <div className="flex flex-row justify-center items-center gap-3 sm:gap-6 md:gap-8 max-w-4xl mx-auto overflow-x-auto pb-4 px-2">
            {/* Displaying Real Captured reaction selfies inside beautiful iPhone devices if they exist, otherwise showing beautiful placeholders! */}
            {[0, 1, 2].map((index) => {
              const item = captures[index];
              return (
                <div 
                  key={index}
                  className="flex flex-col items-center shrink-0"
                >
                  {/* Smartphone Frame Container */}
                  <div className="relative w-[130px] h-[260px] bg-slate-900 rounded-[24px] border-[4px] border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between p-1.5 transform hover:scale-105 transition-all duration-300">
                    
                    {/* iPhone Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-3 bg-slate-800 rounded-b-lg z-20 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-900 mr-1.5"></div>
                      <div className="w-1 h-1 rounded-full bg-blue-900"></div>
                    </div>

                    {/* App Internal Display */}
                    <div className="bg-white w-full h-full rounded-[18px] overflow-hidden flex flex-col relative pt-4 pb-2">
                      
                      {/* Internal Page header */}
                      <div className="text-center border-b border-gray-100 pb-0.5 flex flex-col items-center">
                        <span className="text-[7px] font-black text-blue-600 tracking-tighter leading-none">Webcam 360</span>
                        <span className="text-[6px] font-semibold text-gray-400 mt-0.5">{t.capturedGallery}</span>
                      </div>

                      {/* Display content */}
                      <div className="flex-grow flex flex-col items-center justify-center p-2 relative bg-gray-50">
                        {item ? (
                          // Show actual reaction selfie inside phone mockup
                          <div 
                            className="w-full h-full rounded-md overflow-hidden relative cursor-pointer group"
                            onClick={() => setSelectedCapture(item)}
                          >
                            <img 
                              src={item.photoData} 
                              alt="Selfie" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            {/* Device metadata badge */}
                            <div className="absolute bottom-0.5 left-0.5 right-0.5 bg-black/60 backdrop-blur-xs text-[5px] text-white p-0.5 rounded font-mono flex flex-col">
                              <span className="truncate">DEV: {parseUserAgent(item.userAgent)}</span>
                              <span>TIME: {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                              <Eye className="w-3 h-3 text-white" />
                            </div>
                          </div>
                        ) : (
                          // Fallback mockup placeholders corresponding to indices as in high quality mock screenshots
                          index === 0 ? (
                            <div className="text-center flex flex-col items-center justify-center h-full p-0.5">
                              <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-1">
                                <Camera className="w-3.5 h-3.5" />
                              </div>
                              <p className="text-[7px] font-bold text-gray-400 leading-tight">
                                No images yet
                              </p>
                              <p className="text-[5.5px] text-gray-300 mt-0.5 leading-normal">
                                Generate a webcam link below
                              </p>
                            </div>
                          ) : index === 1 ? (
                            <div className="text-center flex flex-col items-center justify-center h-full p-0.5 text-gray-400">
                              <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-1 animate-pulse">
                                <Send className="w-3 h-3" />
                              </div>
                              <p className="text-[7px] font-bold text-gray-500 leading-tight">Fast Forwarding</p>
                              <p className="text-[5.5px] text-gray-300 mt-0.5 leading-normal max-w-[80px]">
                                Real-time photos sent to Telegram Bot
                              </p>
                            </div>
                          ) : (
                            // Telegram Notification Mockup Chat screen
                            <div className="w-full h-full flex flex-col justify-end text-[5px] font-sans p-0.5">
                              <div className="bg-blue-500 text-white p-0.5 rounded-md max-w-[90px] self-start mb-1 shadow leading-tight">
                                <p className="font-bold">@webcam360orgbot</p>
                                <p className="mt-0.5">🔔 Captured reaction!</p>
                              </div>
                              <div className="bg-gray-200 text-gray-800 p-0.5 rounded-md max-w-[80px] self-end mb-1 leading-tight">
                                <p>Delivering selfie photo...</p>
                              </div>
                              <div className="bg-blue-500 text-white p-0.5 rounded-md max-w-[90px] self-start shadow leading-none">
                                <p>📸 Photo Attached</p>
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {/* Internal Page Button */}
                      <div className="px-1.5 pt-1">
                        <button 
                          onClick={() => openModal()}
                          className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[6px] font-black uppercase tracking-wider transition leading-none"
                        >
                          + Create Link
                        </button>
                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: Your Webcam Links & Giant styled Actions */}
        <div className="mt-16 bg-gray-50/50 border border-gray-100 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-8">
            {t.yourWebcamLinks}
          </h2>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto mb-6">
            <button
              onClick={() => openModal()}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-base font-extrabold rounded-2xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition duration-150 transform active:scale-95 cursor-pointer"
            >
              <LinkIcon className="w-5 h-5 stroke-[2.5]" />
              {t.btnGenerateLink}
            </button>

            <button
              onClick={handleDownloadAppMock}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 px-8 py-4 bg-[#16a34a] hover:bg-[#15803d] text-white text-base font-extrabold rounded-2xl shadow-lg shadow-green-200 hover:shadow-green-300 transition duration-150 transform active:scale-95 cursor-pointer"
            >
              <Download className="w-5 h-5 stroke-[2.5]" />
              {t.btnDownloadApp}
            </button>
          </div>

          {/* Bot mention info */}
          <p className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer mb-10">
            Try <span className="font-bold">@webcam360orgbot</span> Telegram Bot
          </p>

          {/* Links list */}
          <div className="space-y-4 text-left max-w-2xl mx-auto">
            {links.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 font-medium">
                No links available. Click "Generate Webcam Link" to create one!
              </div>
            ) : (
              links.map((link) => {
                const fullUrl = `${window.location.origin}/?v=${link.id}`;
                return (
                  <div 
                    key={link.id}
                    onClick={() => onLinkSelected(link.id)}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs hover:shadow-md transition cursor-pointer relative group"
                  >
                    <div className="flex items-start gap-4">
                      {/* Globe/Link Graphic Icon */}
                      <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-gray-900 tracking-tight text-base">
                            {link.id}
                          </span>
                          <span className="text-[10px] font-bold bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-mono">
                            👁️ {link.clicks} clicks • 📸 {link.capturesCount} pictures
                          </span>
                        </div>
                        <p className="text-xs text-blue-600 break-all select-all mt-1">
                          {fullUrl}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto relative z-10">
                      {/* Edit Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openModal(link);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-gray-300 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                        {t.edit}
                      </button>

                      {/* Copy Button */}
                      <button
                        onClick={(e) => handleCopy(link.id, e)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                          copiedId === link.id
                            ? 'bg-blue-50 border-blue-200 text-blue-600'
                            : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {copiedId === link.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-blue-600" />
                            {t.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-gray-400" />
                            {t.copy}
                          </>
                        )}
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={(e) => handleDeleteLink(link.id, e)}
                        className="p-2 rounded-lg hover:bg-red-50 hover:text-red-600 text-gray-400 transition"
                        title="Delete Link"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Setup instruction details */}
        <div className="max-w-3xl mx-auto mt-16 bg-gray-50 rounded-2xl p-6 border border-gray-100 text-xs text-gray-500 space-y-4">
          <h4 className="font-extrabold text-gray-800 flex items-center gap-2 text-sm">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            {t.tipsTitle}
          </h4>
          <ul className="list-disc list-inside space-y-2 pl-1 leading-relaxed">
            <li>{t.tip1}</li>
            <li>{t.tip2}</li>
            <li>{t.tip3}</li>
          </ul>
          <p className="text-[10px] text-red-500/90 font-medium pt-2 border-t border-gray-200/60 leading-relaxed flex items-start gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
            <span>{t.disclaimer}</span>
          </p>
        </div>

      </div>

      {/* DIALOG MODAL: Generate / Edit Webcam Link */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-10"
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-black text-gray-900">
                  {editingLink ? t.editModalTitle : t.createModalTitle}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 text-gray-400 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    {t.fieldTitle}
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder={t.fieldTitlePlaceholder}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                  />
                </div>

                {/* Custom Background Image URL */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                    {t.fieldBgImage}
                  </label>
                  <input 
                    type="url"
                    placeholder={t.fieldBgImagePlaceholder}
                    value={bgImageUrl}
                    onChange={(e) => setBgImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                    Provides a realistic background image for the player interface, giving a clean and persuasive environment.
                  </p>
                </div>

                {/* Telegram Bot Config */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      {t.fieldTelegramToken}
                    </label>
                    <input 
                      type="text"
                      placeholder={t.fieldTelegramTokenPlaceholder}
                      value={telegramBotToken}
                      onChange={(e) => setTelegramBotToken(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      {t.fieldTelegramChatId}
                    </label>
                    <input 
                      type="text"
                      placeholder={t.fieldTelegramChatIdPlaceholder}
                      value={telegramChatId}
                      onChange={(e) => setTelegramChatId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition font-mono"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-blue-600/90 leading-relaxed bg-blue-50/50 p-2.5 rounded-lg border border-blue-100 flex items-start gap-1.5">
                  <Send className="w-3.5 h-3.5 mt-0.5 text-blue-600 shrink-0" />
                  <span>
                    When configured, Webcam360 will automatically post all 5 reaction pictures in high quality to your Telegram bot. Use @userinfobot to find your Chat ID.
                  </span>
                </p>

                {/* Action select */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    {t.fieldRedirect}
                  </label>
                  <select
                    value={redirectType}
                    onChange={(e) => setRedirectType(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition cursor-pointer bg-white"
                  >
                    <option value="funny_video">Funny Cat Compilation 🐱</option>
                    <option value="rickroll">VGA/GTA 6 Leak (Rickroll) 🎮</option>
                    <option value="scary_jump">Ghost Jump scare 👻</option>
                    <option value="meme">Classic Troll Meme 🤡</option>
                    <option value="custom">Custom Redirection URL 🔗</option>
                  </select>
                </div>

                {/* Custom Redirection URL */}
                {redirectType === 'custom' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      {t.fieldCustomRedirect}
                    </label>
                    <input 
                      type="url"
                      required
                      placeholder="https://example.com/your-gift-or-video"
                      value={customRedirectUrl}
                      onChange={(e) => setCustomRedirectUrl(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition"
                  >
                    {t.btnCancel}
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    {creating ? t.btnCreating : t.btnSave}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PHOTO ZOOM LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedCapture && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCapture(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden z-10"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
                <div>
                  <h3 className="font-extrabold text-slate-100 text-sm">Webcam 360 Capture</h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5 line-clamp-1">{selectedCapture.linkTitle}</p>
                </div>
                <button
                  onClick={() => setSelectedCapture(null)}
                  className="p-1 rounded-full hover:bg-slate-800 text-slate-400 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Photo Display */}
              <div className="bg-black aspect-[4/3] flex items-center justify-center">
                <img
                  src={selectedCapture.photoData}
                  alt="Zoom reaction selfie"
                  className="max-h-[60vh] w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Controls & Metadata */}
              <div className="p-5 bg-slate-950 text-slate-400 text-xs space-y-3">
                <div className="space-y-1 font-mono text-[10px]">
                  <p className="flex justify-between">
                    <span>Device:</span>
                    <span className="text-slate-300">{selectedCapture.userAgent}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Captured At:</span>
                    <span className="text-slate-300">{new Date(selectedCapture.timestamp).toLocaleString()}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <a
                    href={selectedCapture.photoData}
                    download={`webcam360-reaction-${selectedCapture.id}.jpg`}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl text-center text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <Download className="w-4 h-4 stroke-[2.5]" />
                    Download Image
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-20 border-t border-gray-100 py-10 text-center text-xs text-gray-400 font-mono">
        <p>&copy; 2026 Webcam 360 Platform &bull; Professional Reaction Capture Suite</p>
        <p className="text-[10px] text-gray-300 mt-1">Play responsibly. Respect privacy and follow compliance standards.</p>
      </footer>

    </div>
  );
}
