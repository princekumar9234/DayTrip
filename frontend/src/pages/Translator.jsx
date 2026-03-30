import { useState } from "react";
import axios from "axios";
import {
  ArrowLeft,
  Loader2,
  Languages,
  Copy,
  Volume2,
  ArrowRightLeft,
  Check,
  Sparkles,
  Search,
  Mic,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = "/api";

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "hi", name: "Hindi",  flag: "🇮🇳" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "es", name: "Spanish",flag: "🇪🇸" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "ja", name: "Japanese",flag: "🇯🇵" },
  { code: "ko", name: "Korean",  flag: "🇰🇷" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
];

const Translator = () => {
  const navigate = useNavigate();
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}/translate`, {
        text: inputText,
        sourceLang: sourceLang,
        targetLang: targetLang,
      });
      setOutputText(response.data.translatedText);
    } catch (error) {
      console.error("Translation error:", error);
      setOutputText(""); 
      alert("Translation failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'en' ? 'en-US' : (sourceLang === 'hi' ? 'hi-IN' : sourceLang);
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
    };
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (!outputText) return;
    const utterance = new SpeechSynthesisUtterance(outputText);
    
    // Map short codes to regional codes for better speech synthesis support
    const langMap = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'ja': 'ja-JP',
      'ko': 'ko-KR',
      'zh': 'zh-CN'
    };
    
    utterance.lang = langMap[targetLang] || targetLang;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-mesh pb-28 lg:pb-20">
      {/* ── Header ── */}
      <div className="sticky top-0 lg:top-16 z-20 glass border-b border-white/5">
        <div className="flex items-center gap-3 px-5 py-4">
          <button onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10" 
            style={{ background: 'rgba(99, 102, 241, 0.07)', border: '1px solid var(--glass-border)' }}>
            <ArrowLeft className="w-5 h-5 text-main" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-main">Translator</h1>
            <p className="text-dim text-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-primary-400" /> AI-Powered
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 py-6 max-w-2xl mx-auto space-y-6">
        
        {/* ── Language Selection ── */}
        <div className="glass-card p-2 flex items-center justify-between gap-3 bg-opacity-70 dark:bg-opacity-20">
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="flex-1 bg-adaptive border border-adaptive rounded-xl px-4 py-3 text-sm font-semibold text-main outline-none hover:border-primary-500/50 transition-all cursor-pointer appearance-none shadow-sm"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-secondary-bg text-main">
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>

          <button onClick={handleSwap}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary-500/10 border border-primary-500/20 text-primary-400 hover:bg-primary-500/20 transition-all shadow-sm">
            <ArrowRightLeft className="w-5 h-5" />
          </button>

          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="flex-1 bg-adaptive border border-adaptive rounded-xl px-4 py-3 text-sm font-semibold text-main outline-none hover:border-primary-500/50 transition-all cursor-pointer appearance-none shadow-sm"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-secondary-bg text-main">
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>
        </div>

        {/* ── Input Card ── */}
        <div className="glass-card p-1 overflow-hidden border-adaptive bg-opacity-70 dark:bg-opacity-10">
          <div className="px-4 py-3 flex items-center justify-between border-b border-adaptive text-dim">
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Source Text</span>
            </div>
            <button
              onClick={handleVoiceInput}
              className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary-500/10 text-primary-400 hover:bg-primary-500/20 active:scale-95 transition-all"
              title="Voice Input"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type or paste text here..."
            className="w-full bg-transparent p-5 min-h-[160px] resize-none outline-none text-main text-lg placeholder:text-dim/40"
          />
          <div className="px-5 py-2 flex justify-end text-[10px] font-medium text-dim/60">
            {inputText.length} characters
          </div>
        </div>

        {/* ── Action Button ── */}
        <button
          onClick={handleTranslate}
          disabled={!inputText.trim() || isLoading}
          className="btn-primary w-full flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
          style={{ borderRadius: '18px', padding: '18px' }}
        >
          {isLoading ? (
            <><Loader2 className="w-6 h-6 animate-spin" /> Translating...</>
          ) : (
            <><Languages className="w-6 h-6" /> Translate Now</>
          )}
        </button>

        {/* ── Output Card ── */}
        {outputText && (
          <div className="glass-card p-1 overflow-hidden border-primary-500/30 animate-slide-up shadow-2xl shadow-primary-500/10">
            <div className="px-4 py-3 flex items-center justify-between border-b border-adaptive/50">
              <div className="flex items-center gap-2 text-primary-400">
                <Sparkles className="w-3.5 h-3.5 fill-primary-400/20" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Translation Result</span>
              </div>
              <div className="flex gap-2">
                <button onClick={handleCopy} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors text-dim">
                  {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                </button>
                <button onClick={handleSpeak} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors text-dim">
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 min-h-[120px]">
              <p className="text-main text-xl font-medium leading-relaxed">
                {outputText}
              </p>
            </div>
          </div>
        )}

        {/* ── Quick Travel Phrases ── */}
        <div className="pt-2">
          <p className="text-xs font-bold text-dim uppercase tracking-widest mb-4 ml-1 opacity-60">Traveler's Essentials</p>
          <div className="flex flex-wrap gap-3">
            {[
              "Hello, how are you?",
              "Where is the nearest landmark?",
              "Thank you for your help!",
              "How much does this cost?",
              "Can you show me the way?",
            ].map((phrase) => (
              <button
                key={phrase}
                onClick={() => setInputText(phrase)}
                className="px-4 py-3 rounded-2xl text-xs font-semibold text-main/80 bg-adaptive border border-adaptive hover:border-primary-400/50 hover:bg-primary-500/5 hover:text-main transition-all shadow-sm"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>

  );
};

export default Translator;
