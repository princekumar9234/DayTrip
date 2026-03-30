import { useState } from "react";
import { Phone, X, Shield, Car, Siren } from "lucide-react";

const EmergencySOS = () => {
  const [isOpen, setIsOpen] = useState(false);

  const emergencyContacts = [
    { name: "Police", number: "100", icon: Shield, color: "bg-blue-500", glow: "rgba(59,130,246,0.3)" },
    { name: "Ambulance", number: "108", icon: Car, color: "bg-red-500", glow: "rgba(239,68,68,0.3)" },
    { name: "Emergency", number: "112", icon: Siren, color: "bg-orange-500", glow: "rgba(249,115,22,0.3)" },
  ];

  const handleCall = (number) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <>
      {/* SOS Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 z-40 w-16 h-16 bg-red-600 text-white rounded-2xl shadow-2xl flex items-center justify-center sos-button hover:bg-red-700 transition-all hover:scale-110 active:scale-95"
        aria-label="Emergency SOS"
      >
        <Siren className="w-8 h-8" />
      </button>

      {/* SOS Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-card w-full max-w-sm p-6 animate-slide-up bg-adaptive border-adaptive shadow-2xl shadow-red-500/10">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-500/20 border border-red-500/30 rounded-2xl flex items-center justify-center">
                  <Siren className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-main">Emergency</h2>
                  <p className="text-xs text-red-400 font-medium">Immediate Assistance</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors text-dim"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <p className="text-dim mb-6 text-center text-sm font-medium">
              Tap to call emergency services immediately. Your safety is our priority.
            </p>

            <div className="space-y-3">
              {emergencyContacts.map(({ name, number, icon: Icon, color, glow }) => (
                <button
                  key={number}
                  onClick={() => handleCall(number)}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/05 border border-white/05 hover:bg-white/10 hover:border-white/10 transition-all active:scale-[0.98]"
                  style={{ boxShadow: `0 4px 12px ${glow}` }}
                >
                  <div
                    className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-main text-sm">{name}</p>
                    <p className="text-2xl font-bold text-main tracking-tight">{number}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-green-500" />
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full mt-6 py-4 bg-adaptive border border-adaptive text-dim rounded-2xl font-semibold hover:bg-white/5 transition-all text-sm"
            >
              Go Back
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default EmergencySOS;
