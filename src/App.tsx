/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Copy, 
  ShieldCheck, 
  Zap,
  Info,
  History
} from 'lucide-react';
import { CardNetwork, CARD_NETWORKS } from './types';
import { 
  validateLuhn, 
  detectNetwork, 
  generateCardNumber, 
  formatCardNumber 
} from './utils';

const CardPreview = ({ number, network, holder = "VALID USER", expiry = "12/28" }: { number: string, network: CardNetwork, holder?: string, expiry?: string }) => {
  const formatted = useMemo(() => formatCardNumber(number, network), [number, network]);
  
  const getCardColor = () => {
    switch (network) {
      case CardNetwork.VISA: return 'from-blue-600 to-blue-800';
      case CardNetwork.MASTERCARD: return 'from-orange-500 to-red-600';
      case CardNetwork.AMEX: return 'from-emerald-500 to-teal-700';
      case CardNetwork.DISCOVER: return 'from-orange-400 to-orange-600';
      case CardNetwork.DINERS: return 'from-slate-600 to-slate-800';
      case CardNetwork.JCB: return 'from-purple-600 to-indigo-800';
      default: return 'from-zinc-700 to-zinc-900';
    }
  };

  return (
    <motion.div 
      layout
      className={`relative w-full max-w-sm aspect-[1.586/1] rounded-2xl p-6 text-white shadow-2xl bg-gradient-to-br ${getCardColor()} overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
      
      <div className="relative h-full flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="w-12 h-10 bg-yellow-400/80 rounded-md shadow-inner flex items-center justify-center">
            <div className="w-8 h-6 border border-black/20 rounded-sm" />
          </div>
          <div className="text-right">
            <span className="text-xs font-bold tracking-widest opacity-80 uppercase">{network}</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xl sm:text-2xl font-mono tracking-[0.2em] drop-shadow-md">
            {formatted || '•••• •••• •••• ••••'}
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] opacity-60 uppercase tracking-wider">Card Holder</p>
            <p className="text-sm font-medium tracking-wide uppercase">{holder}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] opacity-60 uppercase tracking-wider">Expires</p>
            <p className="text-sm font-medium">{expiry}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [inputNumber, setInputNumber] = useState('');
  const [generatedCards, setGeneratedCards] = useState<{number: string, network: CardNetwork, id: string}[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const validation = useMemo(() => {
    const clean = inputNumber.replace(/\D/g, '');
    const network = detectNetwork(clean);
    const isValid = validateLuhn(clean);
    const lengthValid = CARD_NETWORKS.find(n => n.network === network)?.lengths.includes(clean.length) || false;
    
    return {
      network,
      isValid,
      lengthValid,
      isComplete: clean.length >= 13
    };
  }, [inputNumber]);

  const handleGenerate = (network: CardNetwork) => {
    const num = generateCardNumber(network);
    setGeneratedCards(prev => [{
      number: num,
      network,
      id: Math.random().toString(36).substr(2, 9)
    }, ...prev].slice(0, 5));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-zinc-900 font-sans selection:bg-indigo-100">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">ValidMYCard</h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">Docs</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">API</a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Validator */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-indigo-50 p-2 rounded-xl">
                  <CreditCard className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Card Validator</h2>
                  <p className="text-sm text-zinc-500">Verify any card number using Luhn algorithm</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="relative">
                  <input
                    type="text"
                    value={inputNumber}
                    onChange={(e) => setInputNumber(e.target.value.replace(/[^\d\s]/g, ''))}
                    placeholder="0000 0000 0000 0000"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-4 text-xl font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-zinc-300"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {inputNumber && (
                      <button 
                        onClick={() => setInputNumber('')}
                        className="p-1 hover:bg-zinc-200 rounded-full transition-colors"
                      >
                        <XCircle className="w-5 h-5 text-zinc-400" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Network</p>
                    <p className="font-semibold text-sm truncate">{validation.network}</p>
                  </div>
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Luhn Check</p>
                    <div className="flex items-center gap-1.5">
                      {validation.isComplete ? (
                        validation.isValid ? 
                        <span className="text-emerald-600 flex items-center gap-1 text-sm font-bold"><CheckCircle2 className="w-4 h-4" /> Valid</span> : 
                        <span className="text-rose-600 flex items-center gap-1 text-sm font-bold"><XCircle className="w-4 h-4" /> Invalid</span>
                      ) : <span className="text-zinc-400 text-sm font-bold">-</span>}
                    </div>
                  </div>
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Length</p>
                    <div className="flex items-center gap-1.5">
                      {validation.isComplete ? (
                        validation.lengthValid ? 
                        <span className="text-emerald-600 flex items-center gap-1 text-sm font-bold"><CheckCircle2 className="w-4 h-4" /> OK</span> : 
                        <span className="text-rose-600 flex items-center gap-1 text-sm font-bold"><XCircle className="w-4 h-4" /> Error</span>
                      ) : <span className="text-zinc-400 text-sm font-bold">-</span>}
                    </div>
                  </div>
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    <p className="text-[10px] uppercase font-bold text-zinc-400 mb-1">Status</p>
                    <p className={`text-sm font-bold ${validation.isValid && validation.lengthValid ? 'text-emerald-600' : 'text-zinc-400'}`}>
                      {validation.isValid && validation.lengthValid ? 'Verified' : 'Pending'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <CardPreview 
                    number={inputNumber.replace(/\s/g, '')} 
                    network={validation.network} 
                  />
                </div>
              </div>
            </section>

            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-50 p-2 rounded-xl">
                    <History className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Recent Generations</h2>
                    <p className="text-sm text-zinc-500">Quickly copy test card numbers</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {generatedCards.length === 0 ? (
                    <div className="text-center py-8 text-zinc-400 border-2 border-dashed border-zinc-100 rounded-2xl">
                      No cards generated yet
                    </div>
                  ) : (
                    generatedCards.map((card) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-indigo-200 transition-colors group"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-[10px] ${
                            card.network === CardNetwork.VISA ? 'bg-blue-600' : 
                            card.network === CardNetwork.MASTERCARD ? 'bg-orange-500' : 
                            card.network === CardNetwork.AMEX ? 'bg-emerald-600' : 'bg-zinc-700'
                          }`}>
                            {card.network.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-mono text-sm tracking-wider">{formatCardNumber(card.number, card.network)}</p>
                            <p className="text-[10px] text-zinc-400 uppercase font-bold">{card.network}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => copyToClipboard(card.number, card.id)}
                          className="p-2 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-zinc-200 transition-all active:scale-95"
                        >
                          {copiedId === card.id ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-zinc-400 group-hover:text-indigo-600" />
                          )}
                        </button>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>

          {/* Right Column: Generator */}
          <div className="lg:col-span-5 space-y-8">
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200 h-fit sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-indigo-50 p-2 rounded-xl">
                  <Zap className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Quick Generator</h2>
                  <p className="text-sm text-zinc-500">Generate valid test numbers</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {CARD_NETWORKS.map((network) => (
                  <button
                    key={network.network}
                    onClick={() => handleGenerate(network.network)}
                    className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                        <CreditCard className="w-4 h-4 text-zinc-400 group-hover:text-indigo-600" />
                      </div>
                      <span className="font-semibold text-sm">{network.network}</span>
                    </div>
                    <RefreshCw className="w-4 h-4 text-zinc-300 group-hover:text-indigo-500 group-hover:rotate-180 transition-all duration-500" />
                  </button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-indigo-600 shrink-0" />
                  <p className="text-xs text-indigo-900 leading-relaxed">
                    These numbers are generated using the <strong>Luhn algorithm</strong> and are for testing purposes only. They will pass validation checks but are not real financial instruments.
                  </p>
                </div>
              </div>
            </section>
          </div>

        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-zinc-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-bold">ValidMYCard</span>
          </div>
          <p className="text-sm text-zinc-400">
            Built for developers and QA engineers. No data is stored on our servers.
          </p>
          <div className="flex gap-6 text-sm font-medium text-zinc-400">
            <a href="#" className="hover:text-zinc-900">Privacy</a>
            <a href="#" className="hover:text-zinc-900">Terms</a>
            <a href="#" className="hover:text-zinc-900">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
