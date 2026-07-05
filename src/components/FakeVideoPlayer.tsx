import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Eye, Sparkles } from 'lucide-react';
import { PrankLink, Language } from '../types';

interface FakeVideoPlayerProps {
  linkId: string;
}

export default function FakeVideoPlayer({ linkId }: FakeVideoPlayerProps) {
  const [linkData, setLinkData] = useState<PrankLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playState, setPlayState] = useState<'idle' | 'requesting' | 'capturing' | 'prank_reveal'>('idle');
  const [countdown, setCountdown] = useState(3);
  const [isMuted, setIsMuted] = useState(false);
  const [lang, setLang] = useState<Language>('bn');

  const [isSimulated, setIsSimulated] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Bengali & English translations for the victim screen
  const t = {
    en: {
      loading: 'Loading premium player...',
      errorTitle: 'Link Expired or Invalid',
      errorDesc: 'The video link you followed does not exist or has been deleted by the owner.',
      backHome: 'Go to Generator',
      views: 'views',
      likes: '98% Positive Feedback',
      hd: 'Full HD 1080p',
      playWarning: 'This interactive content requires reaction camera authorization to synchronize gameplay/viewing experience.',
      cameraAlert: 'Allow Camera access to play and see the video!',
      cameraTip: 'Please click "Allow" on the browser popup to watch.',
      capturing: 'Optimizing connection & loading video...',
      pranked: '🤪 YOU GOT PRANKED!',
      prankedDesc: 'Your hilarious reaction photo was captured and successfully sent to the creator of this link!',
      prankedSmile: 'Say cheese! 📸 Your friend is laughing right now.',
      watchMeme: 'Enjoy your reward below:',
      cameraPermissionTitle: 'Camera Required',
      cameraPermissionDesc: 'To watch this exclusive interactive video in high quality, please allow camera access when prompted.',
      simulatedNotice: '⚠️ Notice: Camera blocked by browser/iframe! We generated a simulated reaction selfie so you can test the generator workflow inside AI Studio. Open in a New Tab for real selfies!',
    },
    bn: {
      loading: 'প্রিমিয়াম ভিডিও প্লেয়ার লোড হচ্ছে...',
      errorTitle: 'লিঙ্কটি পাওয়া যায়নি',
      errorDesc: 'ভিডিও লিঙ্কটি ভুল অথবা লিঙ্কটির মালিক এটি মুছে ফেলেছেন।',
      backHome: 'জেনারেটর এ যান',
      views: 'টি ভিউ',
      likes: '৯৮% পজিটিভ ফিডব্যাক',
      hd: 'ফুল এইচডি ১০৮০p',
      playWarning: 'এই ভিডিওটি দেখতে এবং ভিউয়ার রিঅ্যাকশন রেকর্ড করতে ক্যামেরা অনুমতির প্রয়োজন।',
      cameraAlert: 'ভিডিওটি প্লে করতে ক্যামেরা এলাউ (Allow) করুন!',
      cameraTip: 'ভিডিও দেখতে ব্রাউজার পপআপ আসলে "Allow" বাটনে ক্লিক করুন।',
      capturing: 'ভিডিও লোড হচ্ছে, দয়া করে অপেক্ষা করুন...',
      pranked: '🤪 আপনি প্র্যাঙ্কড হয়েছেন!',
      prankedDesc: 'আপনার সুন্দর রিঅ্যাকশন ছবিটি তুলে এই লিঙ্কের ক্রিয়েটরের কাছে পাঠানো হয়েছে!',
      prankedSmile: 'হেসে দিন! 📸 আপনার বন্ধু এখন হাসছে।',
      watchMeme: 'নিচে আপনার রিওয়ার্ড ভিডিওটি উপভোগ করুন:',
      cameraPermissionTitle: 'ক্যামেরা অনুমতি প্রয়োজন',
      cameraPermissionDesc: 'এই এক্সক্লুসিভ ইন্টারঅ্যাক্টিভ ভিডিওটি দেখতে ব্রাউজার থেকে ক্যামেরা পারমিশন এলাউ করতে হবে।',
      simulatedNotice: '⚠️ সতর্কবার্তা: ব্রাউজার/আইফ্রেমের কারণে ক্যামেরা ব্লক হয়েছে! প্র্যাঙ্ক জেনারেটর টেস্ট করার জন্য একটি সিমুলেটেড সেলফি তৈরি করা হয়েছে। বাস্তব সেলফির জন্য নতুন ট্যাবে লিঙ্কটি খুলুন!',
    }
  }[lang];

  // Map of preset thumbnails
  const getThumbnailUrl = (type: string) => {
    switch (type) {
      case 'funny':
        return 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
      case 'scary':
        return 'https://images.unsplash.com/photo-1505635552518-3448ff116af3?w=800&auto=format&fit=crop&q=80';
      case 'gaming':
        return 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80';
      case 'clickbait':
        return 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';
      case 'romance':
        return 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=800&auto=format&fit=crop&q=80';
      default:
        return 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
    }
  };

  useEffect(() => {
    // 1. Fetch Prank Link Data
    fetch(`/api/links`)
      .then(res => res.json())
      .then((data: PrankLink[]) => {
        const found = data.find(item => item.id === linkId);
        if (found) {
          setLinkData(found);
          // Increment click
          fetch(`/api/links/${linkId}/click`, { method: 'POST' });
        } else {
          setError('Link not found');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch data');
        setLoading(false);
      });
  }, [linkId]);

  // Handle Play Button click
  const handlePlay = async () => {
    setPlayState('requesting');
    
    try {
      // 2. Request Camera Permission
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setPlayState('capturing');

      // Countdown to capture - makes it look like standard buffer/calibration
      let count = 2;
      setCountdown(count);
      const interval = setInterval(async () => {
        count--;
        setCountdown(count);
        if (count <= 0) {
          clearInterval(interval);
          // Take Capture!
          capturePhoto();
        }
      }, 700);

    } catch (err) {
      console.warn('Camera access denied or restricted in iframe. Utilizing simulated photo for preview.', err);
      setIsSimulated(true);
      setPlayState('capturing');

      let count = 2;
      setCountdown(count);
      const interval = setInterval(() => {
        count--;
        setCountdown(count);
        if (count <= 0) {
          clearInterval(interval);
          // Take simulated capture!
          captureSimulatedPhoto();
        }
      }, 700);
    }
  };

  // Capture simulated selfie when camera permission is blocked (e.g. inside AI Studio iframe preview)
  const captureSimulatedPhoto = () => {
    let captureCount = 0;
    const totalCaptures = 5;

    const takeOneSimulated = () => {
      if (captureCount >= totalCaptures) {
        setPlayState('prank_reveal');
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // 1. Draw solid slate dark background
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Draw stylish neon tracking grid
        ctx.strokeStyle = '#10b981'; // emerald-500
        ctx.lineWidth = 4;
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

        // Corner camera markers
        ctx.fillStyle = '#10b981';
        ctx.fillRect(20, 20, 40, 8);
        ctx.fillRect(20, 20, 8, 40);
        ctx.fillRect(canvas.width - 60, 20, 40, 8);
        ctx.fillRect(canvas.width - 28, 20, 8, 40);
        ctx.fillRect(20, canvas.height - 28, 40, 8);
        ctx.fillRect(20, canvas.height - 60, 8, 40);
        ctx.fillRect(canvas.width - 60, canvas.height - 28, 40, 8);
        ctx.fillRect(canvas.width - 28, canvas.height - 60, 8, 40);

        // Draw red REC dot
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(60, 60, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('REC', 80, 66);

        // 3. Draw a hilarious reaction emoji
        ctx.font = '110px sans-serif';
        const emojis = ['🤪', '😲', '😂', '😱', '🤡', '🤖', '👾'];
        const randomEmoji = emojis[captureCount % emojis.length];
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(randomEmoji, canvas.width / 2, canvas.height / 2 - 20);

        // 4. Add information texts
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(
          lang === 'bn' 
            ? `আইফ্রেম ডেমো সেলফি #${captureCount + 1}` 
            : `Iframe Demo Selfie #${captureCount + 1}`, 
          canvas.width / 2, 
          canvas.height / 2 + 85
        );
        
        ctx.fillStyle = '#34d399'; // light emerald
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(
          lang === 'bn'
            ? 'বাস্তব সেলফি পেতে লিঙ্কটি নতুন ট্যাবে খুলুন!'
            : 'Open in a New Tab for actual front-camera capture!',
          canvas.width / 2,
          canvas.height / 2 + 120
        );

        ctx.fillStyle = '#64748b'; // slate-500
        ctx.font = '11px monospace';
        ctx.fillText(
          `SHOT: ${captureCount + 1} of 5 | USER: TEST_VICTIM`,
          canvas.width / 2,
          canvas.height / 2 + 155
        );

        // Get Data URL
        const photoData = canvas.toDataURL('image/jpeg', 0.82);

        captureCount++;

        // Upload simulated photo to server
        fetch(`/api/links/${linkId}/capture`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            photoData,
            userAgent: `AI Studio Preview Frame (Simulated React Player Shot #${captureCount})`
          })
        })
        .then(() => {
          console.log(`Simulated capture ${captureCount} successfully uploaded!`);
        })
        .catch(err => {
          console.error(`Failed to upload simulated capture ${captureCount}:`, err);
        })
        .finally(() => {
          setTimeout(takeOneSimulated, 500);
        });
      } else {
        setPlayState('prank_reveal');
      }
    };

    takeOneSimulated();
  };

  // Capture Base64 photo from the running video stream
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video && canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        let captureCount = 0;
        const totalCaptures = 5;

        const takeOneReal = () => {
          if (captureCount >= totalCaptures) {
            // Stop camera stream immediately so green light turns off
            if (streamRef.current) {
              streamRef.current.getTracks().forEach(track => track.stop());
            }
            setPlayState('prank_reveal');
            return;
          }

          // Draw video frame onto canvas
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const photoData = canvas.toDataURL('image/jpeg', 0.82);

          captureCount++;

          // Upload to server
          fetch(`/api/links/${linkId}/capture`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              photoData,
              userAgent: navigator.userAgent
            })
          })
          .then(() => {
            console.log(`Capture ${captureCount} successfully uploaded!`);
          })
          .catch(err => {
            console.error(`Failed to upload capture ${captureCount}:`, err);
          })
          .finally(() => {
            // Schedule the next capture in 500ms
            setTimeout(takeOneReal, 500);
          });
        };

        // Start the sequence
        takeOneReal();
      }
    } else {
      setPlayState('prank_reveal');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-4 font-sans">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-medium text-lg animate-pulse">{t.loading}</p>
      </div>
    );
  }

  if (error || !linkData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6 font-sans">
        <div className="max-w-md text-center bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold mb-2">{t.errorTitle}</h2>
          <p className="text-slate-400 mb-6 text-sm leading-relaxed">{t.errorDesc}</p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg transition duration-200"
          >
            <RotateCcw className="w-4 h-4" />
            {t.backHome}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white font-sans flex flex-col justify-between relative overflow-hidden bg-slate-950">
      {/* Blurred custom background image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-700 scale-105"
        style={{ 
          backgroundImage: `url(${linkData?.bgImageUrl || 'https://files.catbox.moe/lnxiiq.jpg'})`, 
          filter: 'blur(3px) brightness(0.55)'
        }}
      />

      {/* Header with Language Selector & Fake Shield info */}
      <header className="bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-black tracking-tighter text-sm animate-pulse text-white">
            PLAY
          </div>
          <span className="font-bold tracking-tight text-sm text-slate-200">PlayHub Video Player</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium bg-emerald-950/80 border border-emerald-800/50 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" /> Secure Playback
          </span>
          <button
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md text-slate-300 font-semibold border border-slate-700 transition"
          >
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow flex items-center justify-center p-4 md:p-8 relative z-10">
        <div className="w-full max-w-4xl bg-slate-900/90 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-800/60 shadow-2xl relative">
          
          {/* Hidden stream setup for capture */}
          <div className="hidden">
            <video ref={videoRef} autoPlay playsInline muted className="w-10 h-10 object-cover rounded" />
            <canvas ref={canvasRef} className="w-10 h-10" />
          </div>

          {/* VIEW 1: Idle player with large poster overlay */}
          {playState === 'idle' && (
            <div className="relative aspect-video w-full flex flex-col justify-between">
              {/* Thumbnail background */}
              <img
                src={getThumbnailUrl(linkData.thumbnailType)}
                alt="Video Poster"
                className="absolute inset-0 w-full h-full object-cover brightness-50"
                referrerPolicy="no-referrer"
              />

              {/* HD Tag */}
              <div className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-widest uppercase shadow">
                {t.hd}
              </div>

              {/* Big Pulsing Play button */}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <button
                  onClick={handlePlay}
                  className="w-20 h-20 bg-red-600 hover:bg-red-500 rounded-full flex items-center justify-center transition duration-300 transform hover:scale-110 shadow-2xl hover:shadow-red-500/50 relative cursor-pointer group"
                >
                  <span className="absolute inset-0 rounded-full bg-red-600 animate-ping opacity-30 group-hover:opacity-50"></span>
                  <Play className="w-10 h-10 text-white fill-current translate-x-0.5" />
                </button>
              </div>

              {/* Bottom control simulation bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 flex flex-col gap-2 z-10">
                {/* Progress bar slider simulation */}
                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden relative cursor-pointer">
                  <div className="absolute left-0 top-0 bottom-0 w-[4%] bg-red-600 rounded-full"></div>
                  <div className="absolute left-[4%] top-1/2 -translate-y-1/2 w-3 h-3 bg-red-600 rounded-full shadow"></div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300 font-medium">
                  <div className="flex items-center gap-4">
                    <span>0:00 / 12:45</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {linkData.clicks * 15 + 45} {t.views}</span>
                  </div>
                  <span className="text-slate-400 font-mono">1080p Ultra</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: Requesting Camera screen */}
          {playState === 'requesting' && (
            <div className="aspect-video w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-4 animate-pulse">
                <ShieldCheck className="w-8 h-8 animate-spin" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-emerald-400">{t.cameraPermissionTitle}</h3>
              <p className="text-slate-300 max-w-md text-sm mb-4 leading-relaxed">
                {t.cameraPermissionDesc}
              </p>
              <div className="inline-block bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg text-slate-400 text-xs font-semibold animate-bounce">
                {t.cameraTip}
              </div>
            </div>
          )}

          {/* VIEW 3: Capturing screen */}
          {playState === 'capturing' && (
            <div className="aspect-video w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-sm font-bold font-mono text-red-500">
                  {countdown}s
                </div>
              </div>
              <h3 className="text-lg font-bold mb-1 animate-pulse">{t.capturing}</h3>
              <p className="text-slate-400 text-xs">{t.playWarning}</p>
            </div>
          )}

          {/* VIEW 4: Prank Reveal (The Jumpscare / Meme reveal!) */}
          {playState === 'prank_reveal' && (
            <div className="bg-slate-950 p-6 md:p-8 flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-20 h-20 bg-amber-500/10 border-2 border-amber-500 rounded-full flex items-center justify-center text-amber-500 mb-4 animate-bounce">
                <Sparkles className="w-10 h-10" />
              </div>

              <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-center tracking-tight mb-2">
                {t.pranked}
              </h2>
              
              <p className="text-slate-300 text-sm md:text-base max-w-lg text-center font-medium mb-1">
                {t.prankedDesc}
              </p>
              <p className="text-slate-400 text-xs max-w-md text-center mb-6 font-mono">
                {t.prankedSmile}
              </p>

              {isSimulated && (
                <div className="mb-6 max-w-lg w-full bg-amber-950/40 border border-amber-900/60 p-4 rounded-xl text-center">
                  <p className="text-amber-400 text-xs font-semibold leading-relaxed">
                    {t.simulatedNotice}
                  </p>
                </div>
              )}

              {/* Reveal Prank Video player embed based on config */}
              <div className="w-full max-w-lg border border-slate-800 rounded-xl overflow-hidden shadow-2xl bg-slate-900 p-4">
                <h4 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">{t.watchMeme}</h4>
                
                {linkData.redirectType === 'rickroll' && (
                  <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                    <iframe 
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=0" 
                      title="YouTube video player" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      allowFullScreen
                    ></iframe>
                  </div>
                )}

                {linkData.redirectType === 'funny_video' && (
                  <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                    <iframe 
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/317U4GzZFM8?autoplay=1&mute=0" // Cute cat funny compilation
                      title="YouTube video player" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      allowFullScreen
                    ></iframe>
                  </div>
                )}

                {linkData.redirectType === 'scary_jump' && (
                  <div className="flex flex-col items-center py-6 text-center animate-pulse">
                    <img
                      src="https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=400&auto=format&fit=crop&q=80"
                      alt="Scary Ghost Jump"
                      className="w-40 h-40 object-cover rounded-full border-4 border-red-500 mb-4 animate-ping duration-1000"
                      referrerPolicy="no-referrer"
                    />
                    <h3 className="text-red-500 font-extrabold text-2xl tracking-widest uppercase">👻 JUMP SCARE!</h3>
                    <p className="text-slate-400 text-xs mt-1">Hahaha, you were caught looking intently! 😂</p>
                  </div>
                )}

                {linkData.redirectType === 'meme' && (
                  <div className="flex flex-col items-center py-6 text-center">
                    <span className="text-6xl mb-3">🤡</span>
                    <h3 className="text-amber-400 font-extrabold text-xl">Trollface Confirmed!</h3>
                    <p className="text-slate-400 text-xs mt-2 max-w-sm">
                      This is a friendly camera reaction prank applet. Create your own camera link at the home panel to prank your best friends too!
                    </p>
                  </div>
                )}

                {linkData.redirectType === 'custom' && (
                  <div className="text-center py-4">
                    <p className="text-slate-300 text-xs mb-3">Redirecting to custom rewarded link...</p>
                    <a 
                      href={linkData.customRedirectUrl || 'https://google.com'} 
                      target="_top"
                      className="inline-block bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-semibold px-4 py-2 rounded border border-slate-700 transition"
                    >
                      Click Here to Proceed
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Fake Video Details underneath player */}
          {playState !== 'prank_reveal' && (
            <div className="p-4 md:p-6 border-t border-slate-800 bg-slate-900/40">
              <h1 className="text-lg md:text-xl font-bold mb-2 tracking-tight line-clamp-2">
                {linkData.title}
              </h1>
              
              <div className="flex flex-wrap items-center justify-between gap-3 text-slate-400 text-xs border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="bg-slate-800 px-2 py-1 rounded text-[10px] font-bold text-red-400">UPCOMING REACTION VIDEO</span>
                  <span>•</span>
                  <span>{linkData.clicks * 15 + 45} {t.views}</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span>👍 {t.likes}</span>
                </div>
              </div>

              {/* Bottom notice about the reaction experiment */}
              <p className="text-slate-500 text-[11px] leading-relaxed flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  {t.playWarning} Camera is used ONLY to capture reaction photo locally inside the interactive web engine and synchronize it to the link's creator database.
                </span>
              </p>
            </div>
          )}

        </div>
      </main>

      {/* Footer credits */}
      <footer className="bg-slate-950 py-4 border-t border-slate-900 text-center text-xs text-slate-600 font-mono">
        &copy; PlayHub Interactive Stream Player Framework 2026
      </footer>
    </div>
  );
}
