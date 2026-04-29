/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UtensilsCrossed, RefreshCw } from 'lucide-react';

const SPOTS = [
  "Jaja",
  "New Hall Amala",
  "Korede Spaghetti",
  "Faculty of Arts",
  "Cook Indomie"
];

const COLORS = [
  "#5d5fef", // Indigo
  "#ff4757", // Coral
  "#ffa502", // Orange
  "#2ed573", // Green
  "#9b59b6"  // Purple
];

/**
 * UNILAG Food Spinner - A modern Spin the Wheel game.
 */
export default function App() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const numSlices = SPOTS.length;
  const sliceDeg = 360 / numSlices;

  useEffect(() => {
    drawWheel();
  }, []);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Initial drawing offset to start the first slice at 12 o'clock
    const drawOffset = -Math.PI / 2;

    for (let i = 0; i < numSlices; i++) {
      const startAngle = (i * sliceDeg * Math.PI) / 180 + drawOffset;
      const endAngle = ((i + 1) * sliceDeg * Math.PI) / 180 + drawOffset;

      // Draw Slice
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius - 10, startAngle, endAngle);
      ctx.fillStyle = COLORS[i];
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw Text
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + (sliceDeg * Math.PI) / 360);
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      ctx.font = "bold 24px Inter, sans-serif";
      // Add a slight shadow to text for readability
      ctx.shadowBlur = 4;
      ctx.shadowColor = "rgba(0,0,0,0.3)";
      ctx.fillText(SPOTS[i], radius - 45, 10);
      ctx.restore();
    }

    // Modern center pin aesthetic
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(0,0,0,0.15)";
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow for stroke
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Small inner circle decoration
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#eee";
    ctx.fill();
  };

  const handleSpin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    const randomExtra = Math.floor(Math.random() * 360);
    const totalSpin = 1800 + randomExtra; // at least 5 full circles
    const newRotation = rotation + totalSpin;
    
    setRotation(newRotation);
  };

  const handleTransitionEnd = () => {
    const actualRotation = rotation % 360;
    // Correctly calculate winner index where 0 degrees is at the top pointer
    // Formula: (Length - (rotation % 360) / sliceDeg) % Length
    const winningIndex = Math.floor((numSlices - (actualRotation / sliceDeg)) % numSlices);
    
    setWinner(SPOTS[winningIndex]);
    setShowPopup(true);
    setIsSpinning(false);
  };

  return (
    <div id="app-container" className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4 selection:bg-indigo-100 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 id="app-title" className="text-4xl md:text-5xl font-black text-indigo-600 tracking-tighter uppercase mb-2">
          UNILAG Food Spinner
        </h1>
        <p className="text-slate-500 font-medium tracking-tight">Can't decide where to eat? Let the wheel decide!</p>
      </motion.div>

      <div id="game-wheel-section" className="relative group">
        {/* Pointer */}
        <div 
          id="wheel-pointer"
          className="absolute top-[-24px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-rose-500 z-10 drop-shadow-md"
        />
        
        {/* The Wheel */}
        <canvas
          id="lunch-wheel"
          ref={canvasRef}
          width="500"
          height="500"
          className="max-w-full h-auto rounded-full bg-white ring-[12px] ring-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-transform duration-[5s] transition-[cubic-bezier(0.15,0,0.15,1)]"
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={handleTransitionEnd}
        />
      </div>

      <motion.button
        id="spin-action-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        disabled={isSpinning}
        onClick={handleSpin}
        className={`mt-10 px-12 py-5 text-2xl font-black rounded-full text-white shadow-xl transition-all duration-300 flex items-center gap-3
          ${isSpinning ? 'bg-slate-300 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:shadow-indigo-200 active:shadow-inner uppercase'}`}
      >
        {isSpinning ? (
          <RefreshCw className="animate-spin w-6 h-6" />
        ) : (
          <UtensilsCrossed className="w-6 h-6" />
        )}
        {isSpinning ? 'SPINNING...' : 'SPIN THE WHEEL'}
      </motion.button>

      <AnimatePresence>
        {showPopup && (
          <div key="overlay" id="result-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <motion.div
              id="result-popup"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-[2rem] p-10 md:p-14 text-center shadow-2xl max-w-md w-full relative overflow-hidden"
            >
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 z-0" />
              
              <div className="relative z-10">
                <h2 className="text-slate-400 font-bold tracking-widest text-sm mb-4 uppercase">Today's choice is:</h2>
                <span id="winner-spotlight" className="block text-4xl md:text-5xl font-black text-indigo-600 mb-10 leading-tight">
                  {winner}
                </span>
                <button
                  id="close-popup-btn"
                  onClick={() => setShowPopup(false)}
                  className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-black transition-colors"
                >
                  LET'S GO!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
