/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { analyzeProduct, generateVariation } from './services/geminiService';
import { Loader2, Sparkles, Eye, Download, X, Upload, Image as ImageIcon, Info, CheckCircle2, RefreshCw, Layout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const STYLES = [
  { name: 'Studio Tối Giản', description: 'Ánh sáng sạch sẽ, chuyên nghiệp, tập trung 100% vào sản phẩm.' },
  { name: 'Bối Cảnh Thực Tế', description: 'Sản phẩm đặt trong môi trường sử dụng ngoài đời thực.' },
  { name: 'Xu Hướng Mạng Xã Hội', description: 'Màu sắc rực rỡ, bố cục sáng tạo phù hợp quảng cáo MXH.' },
  { name: 'Điện Ảnh / Ý Tưởng', description: 'Ánh sáng nghệ thuật, hiệu ứng khói/đèn neon cao cấp.' }
];

const ASPECT_RATIOS = [
  { label: '1:1 Vuông', value: '1:1' },
  { label: '4:3 Chuẩn', value: '4:3' },
  { label: '3:4 Dọc', value: '3:4' },
  { label: '16:9 Ngang', value: '16:9' },
  { label: '9:16 Story', value: '9:16' }
];

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [variations, setVariations] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState(false);
  const [regenerating, setRegenerating] = useState<Record<string, boolean>>({});
  const [viewedImage, setViewedImage] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        setBase64Image(base64.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const processProduct = async () => {
    if (!base64Image) return;
    setLoading(true);
    try {
      const desc = await analyzeProduct(base64Image);
      setDescription(desc || 'Đã phân tích sản phẩm.');
      
      const newVariations: Record<string, string | null> = {};
      for (const style of STYLES) {
        newVariations[style.name] = await generateVariation(base64Image, style.name, desc || '', aspectRatio);
      }
      setVariations(newVariations);
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Có lỗi xảy ra khi xử lý ảnh.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async (styleName: string) => {
    if (!base64Image || !description) return;
    setRegenerating(prev => ({ ...prev, [styleName]: true }));
    try {
      const newImage = await generateVariation(base64Image, styleName, description, aspectRatio);
      setVariations(prev => ({ ...prev, [styleName]: newImage }));
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : `Có lỗi xảy ra khi tạo lại phong cách ${styleName}.`);
    } finally {
      setRegenerating(prev => ({ ...prev, [styleName]: false }));
    }
  };

  const downloadImage = (base64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = base64;
    link.download = `${filename}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen selection:bg-blue-100">
      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-slate-100/30 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold tracking-widest text-blue-600 uppercase bg-blue-50 rounded-full">
              Studio Sáng Tạo AI Chuyên Nghiệp
            </span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight gradient-text mb-6">
              Giám Đốc Sáng Tạo Sản Phẩm AI
            </h1>
            <p className="max-w-2xl mx-auto text-lg text-slate-500 font-light leading-relaxed">
              Biến ảnh sản phẩm gốc thô thành bộ ảnh quảng cáo chuyên nghiệp chỉ trong tích tắc. Vận hành bởi AI tiên tiến giúp tối ưu hóa hiệu quả nội dung.
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Upload & Input */}
          <motion.div 
            className="lg:col-span-5 space-y-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="glass-card p-8 rounded-3xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-slate-900 rounded-lg text-white">
                  <Upload size={20} />
                </div>
                <h2 className="text-xl font-bold">Hình Ảnh Gốc</h2>
              </div>

              <div className="relative group mb-8">
                <input 
                  type="file" 
                  onChange={handleImageUpload} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={`
                  border-2 border-dashed rounded-2xl p-8 transition-all duration-300 flex flex-col items-center justify-center text-center
                  ${image ? 'border-slate-200 bg-slate-50/50' : 'border-slate-300 bg-white group-hover:border-blue-400 group-hover:bg-blue-50/30'}
                `}>
                  {image ? (
                    <div className="relative w-full aspect-square max-h-80 overflow-hidden rounded-xl">
                      <img src={image} alt="Original" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="bg-white/90 px-4 py-2 rounded-full text-xs font-semibold shadow-lg">Đổi hình ảnh</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-all">
                        <ImageIcon size={32} />
                      </div>
                      <p className="text-sm font-medium text-slate-600 mb-1">Click hoặc kéo thả ảnh vào đây</p>
                      <p className="text-xs text-slate-400 italic">Hỗ trợ PNG, JPG (Tối đa 5MB)</p>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                    <Layout size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700">Tỷ Lệ Khung Hình</h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio.value}
                      onClick={() => setAspectRatio(ratio.value)}
                      className={`
                        px-3 py-2 rounded-xl text-[10px] font-bold transition-all border
                        ${aspectRatio === ratio.value 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100' 
                          : 'bg-white text-slate-500 border-slate-100 hover:border-blue-200'}
                      `}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={processProduct} 
                disabled={!image || loading}
                className="w-full mt-8 flex items-center justify-center gap-3 bg-slate-900 text-white py-4 px-6 rounded-2xl font-bold hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-slate-200 active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Đang thiết kế hình ảnh...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    <span>Tạo Album Quảng Cáo</span>
                  </>
                )}
              </button>
            </div>

            {description && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <Info size={18} />
                  </div>
                  <h3 className="font-bold">Kết Quả Phân Tích</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-light italic">
                  "{description}"
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Right Column: Results */}
          <motion.div 
            className="lg:col-span-7 space-y-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-900 rounded-lg text-white">
                  <Sparkles size={20} />
                </div>
                <h2 className="text-xl font-bold">Biến Thể Sáng Tạo</h2>
              </div>
              {Object.keys(variations).length > 0 && (
                <span className="text-xs font-semibold text-green-600 flex items-center gap-1.5 bg-green-50 px-3 py-1 rounded-full">
                  <CheckCircle2 size={14} />
                  Sẵn sàng sử dụng
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {STYLES.map((style, index) => (
                <motion.div 
                  key={style.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + (index * 0.1) }}
                  className="group relative bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500"
                >
                  <div className="p-5 border-b border-slate-50">
                    <h3 className="font-bold text-slate-800">{style.name}</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">{style.description}</p>
                  </div>
                  
                  <div className={`relative bg-slate-50 overflow-hidden ${aspectRatio === '1:1' ? 'aspect-square' : aspectRatio === '16:9' ? 'aspect-video' : aspectRatio === '9:16' ? 'aspect-[9/16]' : aspectRatio === '4:3' ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}>
                    {variations[style.name] && !regenerating[style.name] ? (
                      <>
                        <img 
                          src={variations[style.name]!} 
                          alt={style.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-4">
                          <button 
                            onClick={() => setViewedImage(variations[style.name]!)} 
                            className="p-3 bg-white/90 hover:bg-white rounded-full text-slate-900 shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                            title="Xem Toàn Màn Hình"
                          >
                            <Eye size={20} />
                          </button>
                          <button 
                            onClick={() => handleRegenerate(style.name)} 
                            className="p-3 bg-white/90 hover:bg-white rounded-full text-slate-900 shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75"
                            title="Tạo Lại"
                          >
                            <RefreshCw size={20} />
                          </button>
                          <button 
                            onClick={() => downloadImage(variations[style.name]!, style.name.replace(/\s+/g, '-').toLowerCase())} 
                            className="p-3 bg-white/90 hover:bg-white rounded-full text-slate-900 shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-100"
                            title="Tải Xuống"
                          >
                            <Download size={20} />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300">
                        {loading || regenerating[style.name] ? (
                          <div className="flex flex-col items-center gap-3">
                            <Loader2 className="animate-spin text-blue-500" size={32} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Đang phác thảo...</span>
                          </div>
                        ) : (
                          <>
                            <ImageIcon size={48} strokeWidth={1} />
                            <span className="text-[10px] font-bold uppercase tracking-widest mt-4">Chờ tải ảnh đầu vào</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Fullscreen Viewer */}
      <AnimatePresence>
        {viewedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/95 flex items-center justify-center z-50 p-4 md:p-12 backdrop-blur-sm"
            onClick={() => setViewedImage(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full h-full flex items-center justify-center"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setViewedImage(null)} 
                className="absolute -top-12 right-0 text-white/50 hover:text-white transition-colors"
              >
                <X size={32} />
              </button>
              <img 
                src={viewedImage} 
                alt="Full view" 
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" 
              />
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-4">
                <button 
                  onClick={() => downloadImage(viewedImage, 'ai-creative-export')}
                  className="flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-full font-bold shadow-xl hover:bg-blue-50 transition-colors"
                >
                  <Download size={20} />
                  Tải Bản Độ Phân Giải Cao
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-100 text-center">
        <p className="text-slate-400 text-sm font-light">
          &copy; 2026 Giám Đốc Sáng Tạo Sản Phẩm AI. Thiết kế bằng Gemini AI.
        </p>
      </footer>
    </div>
  );
}
