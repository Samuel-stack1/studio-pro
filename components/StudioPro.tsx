"use client";

import React, { useState, useRef, useEffect } from 'react';
import {
    Twitter,
    Quote as QuoteIcon,
    Layers as LayersIcon,
    Download,
    User,
    CheckCircle,
    Plus,
    Trash2,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Sun,
    Moon,
    Image as ImageIcon,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Palette,
    Grid,
    Zap,
    Box,
    Infinity,
    Type,
    Shuffle,
    Wind,
    Eraser,
    Paintbrush,
    Tv,
    Hash,
    Layout as LayoutIcon,
    Maximize,
    Columns,
    Camera,
    Sliders,
    Upload,
    Library,
    X,
    Italic,
    MoveHorizontal,
    Activity,
    ImagePlus,
    Monitor,
    Square,
    AtSign,
    Play,
    Pause,
    Video as VideoIcon,
    Film,
    Clapperboard,
    Timer,
    Scissors,
    Minus,
    Plus as PlusIcon,
    MessageSquare,
    Bold,
    BadgeCheck,
    Save,
    Cloud,
    CloudLightning,
    Loader
} from 'lucide-react';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import { supabase } from '@/lib/supabase';
import JSZip from 'jszip';

// --- UTILITÁRIOS ---

function getDynamicFontSize(text: any, type: any, manualAdjust: any = 0, layout: any = 'default') {
    const str = text ? text.toString() : "";
    const len = str.length;
    let baseVal = 2.5;

    if (type === 'lifestyle' || type === 'panorama' || type === 'floating' || type === 'series' || type === 'connected' || type === 'tweetCarousel') {
        if (len > 400) baseVal = 0.7;
        else if (len > 250) baseVal = 0.9;
        else if (len > 150) baseVal = 1.3;
        else if (len > 80) baseVal = 1.8;
        else if (len > 40) baseVal = 2.3;
        else baseVal = 3.0;
    } else if (type === 'twitter') {
        if (len > 280) baseVal = 0.85;
        else if (len > 180) baseVal = 1.05;
        else if (len > 100) baseVal = 1.4;
        else baseVal = 1.8;
    } else if (type === 'quote') {
        let quoteBase = 4.0;
        if (layout === 'swiss' || layout === 'sticker') quoteBase = 3.2;
        if (len > 450) baseVal = quoteBase * 0.22;
        else if (len > 200) baseVal = quoteBase * 0.45;
        else if (len > 100) baseVal = quoteBase * 0.7;
        else baseVal = quoteBase;
    }

    const finalSize = Math.max(0.3, baseVal + (manualAdjust * 0.15));
    return `${finalSize}rem`;
}

// Fixed type for textureId to allow indexing
function getBgLayers(base: any, textureId: any, textureColor: any) {
    if (!base) return {};
    const isBaseGradient = base.includes('gradient');
    const layers = [];

    if (textureId && textureId !== 'none' && textureColor) {
        const templates: any = {
            grid: (c: any) => `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
            dots: (c: any) => `radial-gradient(${c} 1px, transparent 1px)`,
            plus: (c: any) => `radial-gradient(circle at center, ${c} 2px, transparent 2px), linear-gradient(to right, ${c} 1px, transparent 1px), linear-gradient(to bottom, ${c} 1px, transparent 1px)`,
            diag: (c: any) => `linear-gradient(45deg, ${c} 1px, transparent 1px)`,
            vStripes: (c: any) => `linear-gradient(90deg, ${c} 1px, transparent 1px)`,
            hStripes: (c: any) => `linear-gradient(0deg, ${c} 1px, transparent 1px)`,
            cross: (c: any) => `linear-gradient(45deg, ${c} 1px, transparent 1px), linear-gradient(-45deg, ${c} 1px, transparent 1px)`,
            noise: () => `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E")`,
        };
        if (templates[textureId]) layers.push(templates[textureId](textureColor));
    }
    if (isBaseGradient) layers.push(base);

    const selectedTex = TEXTURE_OPTIONS.find(t => t.id === textureId);

    return {
        backgroundColor: isBaseGradient ? 'transparent' : base,
        backgroundImage: layers.length > 0 ? layers.join(', ') : 'none',
        backgroundSize: selectedTex ? `${selectedTex.size}, auto` : 'auto'
    };
}

// --- CONFIGURAÇÕES GLOBAIS ---
const FONT_OPTIONS = [
    { id: 'font-apple', name: 'Inter (Apple Look)', family: '"Inter", sans-serif' },
    { id: 'font-system', name: 'System (SF Pro)', family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
    { id: 'font-outfit', name: 'Outfit (Premium)', family: '"Outfit", sans-serif' },
    { id: 'font-bold', name: 'Montserrat (Impacto)', family: '"Montserrat", sans-serif' },
    { id: 'font-serif', name: 'Playfair (Elegante)', family: '"Playfair Display", serif' },
    { id: 'font-brutalist', name: 'Grotesk (Brutal)', family: '"Space Grotesk", sans-serif' },
    { id: 'font-mono', name: 'Mono (Tech)', family: '"JetBrains Mono", monospace' },
];

const ART_PRESETS = [
    { id: 'default', name: 'Padrão', card: 'bg-black/60 backdrop-blur-md border-white/10 shadow-2xl text-white', icon: Monitor },
    { id: 'glassPro', name: 'Glass Pro', card: 'bg-white/10 backdrop-blur-[20px] border border-white/20 shadow-2xl text-white', icon: Infinity },
    { id: 'pureWhite', name: 'Branco Puro', card: 'bg-white border-none shadow-2xl text-black', icon: Square },
    { id: 'neoBrutalism', name: 'Brutalismo', card: 'bg-white border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-black', icon: Box },
    { id: 'cyberNeon', name: 'Cyber Neon', card: 'bg-black border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.3)] text-cyan-400 font-mono', icon: Zap },
    { id: 'minimalist', name: 'Clean', card: 'bg-transparent border-2 border-white/20 text-white', icon: LayoutIcon }
];

const BACKGROUND_BASES = {
    solid: [
        { name: 'Pitch Black', value: '#000000' }, { name: 'Pure White', value: '#ffffff' },
        { name: 'Royal Blue', value: '#1d4ed8' }, { name: 'Deep Purple', value: '#4c1d95' },
        { name: 'Ruby Red', value: '#991b1b' }, { name: 'Forest Green', value: '#064e3b' }
    ],
    gradients: [
        { name: 'Aurora', value: 'linear-gradient(to bottom right, #00c6ff, #0072ff)' },
        { name: 'Sunset', value: 'linear-gradient(to bottom right, #ee0979, #ff6a00)' },
        { name: 'Midnight', value: 'linear-gradient(to bottom right, #232526, #414345)' },
        { name: 'Ocean', value: 'linear-gradient(to bottom right, #0f172a, #1e293b)' }
    ]
};

const TEXTURE_OPTIONS = [
    { id: 'none', name: 'Nenhuma', size: 'auto' },
    { id: 'grid', name: 'Grelha', size: '40px 40px' },
    { id: 'dots', name: 'Pontos', size: '25px 25px' },
    { id: 'plus', name: 'Plus', size: '50px 50px' },
    { id: 'diag', name: 'Diagonal', size: '15px 15px' },
    { id: 'vStripes', name: 'Vertical', size: '20px 100%' },
    { id: 'hStripes', name: 'Horizontal', size: '100% 20px' },
    { id: 'cross', name: 'X-Cross', size: '30px 30px' },
    { id: 'noise', name: 'Grain', size: 'auto' }
];

const QUOTE_LAYOUTS = [
    { id: 'classic', name: 'Clássico', icon: QuoteIcon },
    { id: 'modern', name: 'Moderno', icon: AlignLeft },
    { id: 'magazine', name: 'Revista', icon: Columns },
    { id: 'swiss', name: 'Swiss Bold', icon: Maximize },
    { id: 'sticker', name: 'Sticker', icon: Box },
    { id: 'noir', name: 'Noir', icon: Moon },
    { id: 'geometric', name: 'Geométrico', icon: Grid }
];

// --- COMPONENTES AUXILIARES ---

function VerifiedBadge({ size = 18 }: any) {
    return (
        <div className="relative flex items-center justify-center shrink-0">
            <BadgeCheck size={size} fill="#1d9bf0" className="text-white" />
        </div>
    );
}

function TwitterXIcon({ size = 24, style, className }: any) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} style={style}>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

function SidebarItem({ icon: Icon, label, active, onClick }: any) {
    return (
        <button onClick={onClick} className={`flex-shrink-0 flex items-center justify-center p-3 md:w-full md:flex-col md:py-4 transition-all border-t-2 md:border-t-0 md:border-r-2 ${active ? 'bg-blue-600/10 text-blue-500 border-blue-500 shadow-[inset_0_4px_10px_rgba(59,130,246,0.1)] md:shadow-[inset_-4px_0_10px_rgba(59,130,246,0.1)]' : 'text-slate-400 border-transparent hover:bg-slate-800'}`}>
            <Icon size={20} className="md:w-5 md:h-5 w-6 h-6" />
            <span className="hidden md:block text-[8px] mt-2 font-black uppercase tracking-tighter text-center leading-none px-1">{label}</span>
        </button>
    );
}

function ControlSection({ title, icon: Icon, children, action }: any) {
    return (
        <div className="mb-8 animate-in fade-in slide-in-from-left-2 duration-500">
            <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Icon size={12} className="text-blue-500" /> {title}
                </h3>
                {action}
            </div>
            <div className="space-y-4">{children}</div>
        </div>
    );
}

function ColorInput({ label, value, onChange }: any) {
    return (
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-xl group hover:border-slate-700 transition-colors">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
            <div className="flex items-center gap-2">
                <input type="text" className="bg-transparent text-[10px] text-white w-16 outline-none font-mono text-right" value={value} onChange={(e) => onChange(e.target.value)} />
                <input type="color" className="w-5 h-5 rounded-md cursor-pointer border-none bg-transparent" value={value && value.startsWith('#') ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} />
            </div>
        </div>
    );
}

function FontSelector({ value, onChange }: any) {
    return (
        <div className="space-y-2">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2 block px-1">Tipografia Principal</span>
            <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map(f => (
                    <button key={f.id} onClick={() => onChange(f.family)} className={`p-2.5 rounded-xl border text-[10px] font-black transition-all ${value === f.family ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'}`}>
                        {f.name}
                    </button>
                ))}
            </div>
        </div>
    );
}

function PostBackground({ data, slideImage, slideVideo, videoRef, hideMedia = false }: any) {
    const bgStyle = getBgLayers(data.background, data.texture, data.textureColor);
    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden transition-all duration-500" style={{ backgroundColor: bgStyle.backgroundColor }}>
            <div className="absolute inset-0 w-full h-full" style={{ backgroundImage: bgStyle.backgroundImage, backgroundSize: bgStyle.backgroundSize }}></div>
            {!hideMedia && (
                <>
                    {slideVideo ? (
                        <video ref={videoRef} key={slideVideo} src={slideVideo} className="absolute inset-0 w-full h-full object-cover" autoPlay loop muted playsInline />
                    ) : slideImage ? (
                        <img key={slideImage} src={slideImage} className="absolute inset-0 w-full h-full object-cover" alt="" />
                    ) : null}
                </>
            )}
            {((!hideMedia && (slideVideo || slideImage)) || (data.overlayOpacity > 0)) && (
                <div className="absolute inset-0 bg-black transition-opacity duration-300" style={{ opacity: data.overlayOpacity || 0.4 }}></div>
            )}
        </div>
    );
}

// --- MÓDULOS DOS EDITOR ---

function GalleryModule({ userGallery, setUserGallery, videoGallery, setVideoGallery }: any) {
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (e: any) => {
        setUploading(true);
        const files = Array.from(e.target.files);

        for (const file of files) {
            const f = file as File;
            const ext = f.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;

            const { data, error } = await supabase.storage
                .from('gallery')
                .upload(fileName, f);

            if (data) {
                const { data: publicUrlData } = supabase.storage.from('gallery').getPublicUrl(fileName);
                if (publicUrlData) {
                    const url = publicUrlData.publicUrl;
                    if (f.type.startsWith('video/')) setVideoGallery((p: any) => [url, ...p]);
                    else setUserGallery((p: any) => [url, ...p]);
                }
            } else {
                console.error('Upload error:', error);
            }
        }
        setUploading(false);
    };

    const removeMedia = async (url: string) => {
        // Extract filename from URL
        const fileName = url.split('/').pop();
        if (!fileName) return;

        const { error } = await supabase.storage.from('gallery').remove([fileName]);

        if (!error) {
            if (url.match(/\.(mp4|webm|mov)$/i)) { // Simple check, or check existing lists
                setVideoGallery((p: any) => p.filter((x: any) => x !== url));
            } else {
                setUserGallery((p: any) => p.filter((x: any) => x !== url));
            }
            // Fallback: try removing from both to be safe if extension check fails
            setVideoGallery((p: any) => p.filter((x: any) => x !== url));
            setUserGallery((p: any) => p.filter((x: any) => x !== url));
        } else {
            console.error('Delete error:', error);
        }
    };

    return (
        <div className="space-y-6">
            <ControlSection title="Adicionar ao Banco (Nuvem)" icon={ImagePlus}>
                <label className="w-full h-36 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-blue-600/5 hover:border-blue-500/50 transition-all cursor-pointer group">
                    {uploading ? <Loader className="animate-spin text-blue-500" size={36} /> : <Upload className="text-slate-600 group-hover:text-blue-500 transition-colors" size={36} />}
                    <span className="text-[10px] font-black uppercase text-slate-500 group-hover:text-blue-500">{uploading ? 'Enviando...' : 'Selecionar Mídias'}</span>
                    <input type="file" multiple className="hidden" onChange={handleUpload} accept="image/*,video/*" disabled={uploading} />
                </label>
            </ControlSection>
            <ControlSection title="Minha Galeria" icon={Library}>
                <div className="grid grid-cols-3 gap-2.5 max-h-[500px] overflow-y-auto scrollbar-hide p-1">
                    {userGallery.concat(videoGallery).map((img: any, i: any) => (
                        <div key={i} className="group relative aspect-square rounded-xl overflow-hidden border border-slate-800 shadow-xl transition-transform hover:scale-105 bg-black">
                            {/* Check for video extension or if it was in videoGallery list (simpler to check extension for mixed list) */}
                            {img.match(/\.(mp4|webm|mov)$/i) ? <video src={img} className="w-full h-full object-cover" muted /> : <img src={img} className="w-full h-full object-cover" />}
                            <button onClick={() => removeMedia(img)} className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X size={10} /></button>
                        </div>
                    ))}
                </div>
            </ControlSection>
        </div>
    );
}

function TwitterModule({ data, setData }: any) {
    const handleImageUpload = (e: any) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setData({ ...data, profilePic: reader.result });
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-6">
            <ControlSection title="Dados do Perfil" icon={User}>
                <div className="flex items-center gap-4 mb-4">
                    <div className="relative w-14 h-14 bg-slate-800 rounded-full overflow-hidden flex items-center justify-center border-2 border-slate-700 hover:border-blue-500 transition-all cursor-pointer">
                        {data.profilePic ? <img src={data.profilePic} className="w-full h-full object-cover" alt="Profile" /> : <User className="text-slate-500" size={24} />}
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                    </div>
                    <div className="flex-1 space-y-2">
                        <input type="text" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-sm text-white outline-none focus:ring-1 focus:ring-blue-500" value={data.name || ''} onChange={(e) => setData({ ...data, name: e.target.value })} placeholder="Nome" />
                        <input type="text" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs text-slate-400 font-mono outline-none" value={data.handle || ''} onChange={(e) => setData({ ...data, handle: e.target.value })} placeholder="@handle" />
                    </div>
                </div>
                <textarea rows={4} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-white outline-none resize-none leading-relaxed" value={data.content || ''} onChange={(e) => setData({ ...data, content: e.target.value })} placeholder="Escreva o tweet..." />
                <button onClick={() => setData({ ...data, verified: !data.verified })} className={`w-full p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${data.verified ? 'bg-blue-600/10 border-blue-500 text-blue-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                    <BadgeCheck size={16} /> <span className="text-[10px] font-black uppercase tracking-widest ml-1">Selo de Verificado</span>
                </button>
            </ControlSection>
        </div>
    );
}

function TweetCarouselModule({ data, setData }: any) {
    const handleProfileUpload = (e: any) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setData({ ...data, profilePic: reader.result });
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-6">
            <ControlSection title="Perfil do Carrossel" icon={User}>
                <div className="flex items-center gap-4 mb-4">
                    <div className="relative w-14 h-14 bg-slate-800 rounded-full overflow-hidden flex items-center justify-center border-2 border-slate-700 hover:border-blue-500 transition-all cursor-pointer">
                        {data.profilePic ? <img src={data.profilePic} className="w-full h-full object-cover" alt="Profile" /> : <User className="text-slate-500" size={24} />}
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleProfileUpload} accept="image/*" />
                    </div>
                    <div className="flex-1 space-y-2">
                        <input type="text" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-sm text-white outline-none" value={data.name || ''} onChange={(e) => setData({ ...data, name: e.target.value })} placeholder="Nome" />
                        <input type="text" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs text-slate-400 font-mono outline-none" value={data.handle || ''} onChange={(e) => setData({ ...data, handle: e.target.value })} placeholder="@handle" />
                    </div>
                </div>
                <button onClick={() => setData({ ...data, verified: !data.verified })} className={`w-full p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${data.verified ? 'bg-blue-600/10 border-blue-500 text-blue-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                    <VerifiedBadge size={16} /> <span className="text-[10px] font-black uppercase tracking-widest ml-1">Selo de Verificado</span>
                </button>
            </ControlSection>
        </div>
    );
}

function CarouselConfigModule({ data, setData, currentSlide, setCurrentSlide, onRandom, userGallery, videoGallery, setVideoGallery, title, icon, showCardInputs, activeTab }: any) {
    const handleClipUpload = async (e: any) => {
        const files = Array.from(e.target.files);
        for (const file of files) {
            const f = file as File;
            if (f.type.startsWith('video/')) {
                const ext = f.name.split('.').pop();
                const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;
                const { data } = await supabase.storage.from('gallery').upload(fileName, f);
                if (data) {
                    const { data: publicUrlData } = supabase.storage.from('gallery').getPublicUrl(fileName);
                    if (publicUrlData) setVideoGallery((p: any) => [publicUrlData.publicUrl, ...p]);
                }
            }
        }
    };

    if (!data || !data.slides) return null;

    return (
        <div className="space-y-6">
            <ControlSection title="Mídia do Slide" icon={Library} action={
                (activeTab === 'connected' || activeTab === 'series' || activeTab === 'tweetCarousel') && (
                    <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-600/10 text-blue-500 rounded-lg text-[9px] font-black uppercase border border-blue-600/20 hover:bg-blue-600/20 cursor-pointer">
                        <PlusIcon size={12} /> Add Vídeo <input type="file" className="hidden" accept="video/*" onChange={handleClipUpload} />
                    </label>
                )
            }>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 min-h-[100px]">
                    <div className="grid grid-cols-4 gap-2.5 max-h-48 overflow-y-auto scrollbar-hide p-1">
                        {userGallery.concat(videoGallery).map((img: any, i: any) => (
                            <button key={i} onClick={() => {
                                const s = [...data.slides];
                                if (img.match(/\.(mp4|webm|mov)$/i)) { s[currentSlide].video = img; s[currentSlide].image = null; s[currentSlide].startTime = 0; }
                                else { s[currentSlide].image = img; s[currentSlide].video = null; }
                                setData({ ...data, slides: s });
                            }} className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${data.slides[currentSlide]?.image === img || data.slides[currentSlide]?.video === img ? 'border-blue-500 scale-105 shadow-xl' : 'border-transparent opacity-40 hover:opacity-100'}`}>
                                {img.match(/\.(mp4|webm|mov)$/i) ? <video src={img} className="w-full h-full object-cover" muted /> : <img src={img} className="w-full h-full object-cover" alt="" />}
                            </button>
                        ))}
                    </div>
                </div>
            </ControlSection>

            <ControlSection title={title} icon={icon} action={<button onClick={onRandom} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-600/10 text-blue-500 rounded-lg text-[9px] font-black uppercase border border-blue-600/20 hover:bg-blue-600/20 transition-all"><Shuffle size={12} /> Random</button>}>
                <div className="flex flex-wrap gap-2 mb-4">
                    {data.slides.map((_: any, i: any) => <button key={i} onClick={() => setCurrentSlide(i)} className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black transition-all border ${currentSlide === i ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>{i + 1}</button>)}
                    <button onClick={() => { const s = [...data.slides, { text: "Novo Slide...", image: null, video: null, startTime: 0 }]; setData({ ...data, slides: s }); setCurrentSlide(s.length - 1); }} className="w-9 h-9 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-500 flex items-center justify-center hover:bg-blue-600/20 transition-colors"><PlusIcon size={18} /></button>
                    <button onClick={() => { if (data.slides.length <= 1) return; const s = data.slides.filter((_: any, i: any) => i !== currentSlide); setData({ ...data, slides: s }); setCurrentSlide(Math.max(0, currentSlide - 1)); }} className="w-9 h-9 rounded-xl bg-red-600/10 border border-red-600/20 text-red-500 flex items-center justify-center hover:bg-red-600/20 ml-auto transition-colors"><Trash2 size={16} /></button>
                </div>
                <textarea rows={5} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-white outline-none resize-none focus:ring-1 focus:ring-blue-500 leading-relaxed" value={data.slides[currentSlide]?.text || ''} onChange={(e) => { const s = [...data.slides]; s[currentSlide].text = e.target.value; setData({ ...data, slides: s }); }} placeholder="Digite o conteúdo..." />
            </ControlSection>
        </div>
    );
}

function QuoteModule({ data, setData }: any) {
    return (
        <div className="space-y-6">
            <ControlSection title="Texto da Frase" icon={Type}>
                <textarea rows={4} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm text-white outline-none resize-none focus:ring-1 focus:ring-blue-500 leading-relaxed" value={data.content || ''} onChange={(e) => setData({ ...data, content: e.target.value })} placeholder="Sua frase..." />
                <input type="text" className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 outline-none" value={data.author || ''} onChange={(e) => setData({ ...data, author: e.target.value })} placeholder="Autor da frase" />
                <div className="flex gap-2 mt-2">
                    <button onClick={() => setData({ ...data, italic: !data.italic })} className={`flex-1 p-2.5 rounded-xl border text-[10px] font-black ${data.italic ? 'bg-blue-600 border-blue-500 text-white shadow-md' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>ITÁLICO</button>
                    <div className="flex gap-1">
                        {['left', 'center', 'right'].map(a => (
                            <button key={a} onClick={() => setData({ ...data, align: a })} className={`p-2.5 rounded-xl border transition-all ${data.align === a ? 'bg-blue-600 border-blue-500 text-white shadow-md' : 'bg-slate-900 border-slate-800 text-white'}`}>
                                {a === 'left' ? <AlignLeft size={14} /> : a === 'center' ? <AlignCenter size={14} /> : <AlignRight size={14} />}
                            </button>
                        ))}
                    </div>
                </div>
            </ControlSection>
            <ControlSection title="Layout Visual" icon={LayoutIcon}>
                <div className="grid grid-cols-4 gap-2">
                    {QUOTE_LAYOUTS.map(l => {
                        const IconComp = l.icon;
                        return (
                            <button key={l.id} onClick={() => setData({ ...data, layout: l.id })} className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${data.layout === l.id ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                                <IconComp size={16} />
                                <span className="text-[7px] uppercase font-black text-center">{l.name}</span>
                            </button>
                        );
                    })}
                </div>
            </ControlSection>
        </div>
    );
}

// --- APP PRINCIPAL ---

export default function App() {
    const [activeTab, setActiveTab] = useState<string>('banco');
    const [currentSlide, setCurrentSlide] = useState(0);
    const [userGallery, setUserGallery] = useState<any[]>([]);
    const [videoGallery, setVideoGallery] = useState<any[]>([]);
    const [isExporting, setIsExporting] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'loading' | 'success' | 'error'>('idle');
    const previewRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Initial Cloud Gallery Load
    useEffect(() => {
        const fetchGallery = async () => {
            const { data, error } = await supabase.storage.from('gallery').list('');
            if (!error && data) {
                const images: string[] = [];
                const videos: string[] = [];

                data.forEach(file => {
                    const { data: publicUrlData } = supabase.storage.from('gallery').getPublicUrl(file.name);
                    const url = publicUrlData.publicUrl;
                    if (file.name.match(/\.(mp4|webm|mov)$/i)) videos.push(url);
                    else images.push(url);
                });

                // Sort by recently uploaded if possible, or just push. 
                // Supabase 'list' returns metadata, we could sort by created_at in a real app or use the sort option in list().
                // For now, simple push.

                setUserGallery(images);
                setVideoGallery(videos);
            }
        };
        fetchGallery();
    }, []);

    // ESTADOS INICIAIS
    const [twitterData, setTwitterData] = useState({ handle: '@samuelsotero_', name: 'Samuel Sotero', content: 'Design brutalista.', artStyle: 'default', background: '#000000', texture: 'grid', verified: true, textColor: '#ffffff', fontSizeAdjust: 0, bold: true, fontFamily: '"Inter", sans-serif', profilePic: null });
    const [quoteData, setQuoteData] = useState({ handle: '@samuelsotero_', content: 'Design é inteligência visível.', author: 'Alina Wheeler', align: 'center', layout: 'swiss', background: '#000000', texture: 'none', textureColor: 'rgba(255,255,255,0.1)', textColor: '#ffffff', fontSizeAdjust: 0, bold: true, fontFamily: '"Inter", sans-serif', italic: false });
    const [seriesData, setSeriesData] = useState({ handle: '@samuelsotero_', artStyle: 'default', background: '#000000', texture: 'grid', textureColor: 'rgba(255,255,255,0.1)', textColor: '#ffffff', fontSizeAdjust: 0, overlayOpacity: 0.5, bold: true, fontFamily: '"Inter", sans-serif', slides: [{ text: "O PODER DA SÉRIE.", image: null, video: null, startTime: 0 }] });
    const [lifestyleData, setLifestyleData] = useState({ handle: '@samuelsotero_', overlayOpacity: 0.5, textColor: '#ffffff', fontSizeAdjust: 0, bold: true, fontFamily: '"Inter", sans-serif', slides: [{ text: "ESTILO DE VIDA.", image: null, video: null, startTime: 0 }] });
    const [panoramaData, setPanoramaData] = useState({ handle: '@samuelsotero_', overlayOpacity: 0.5, textColor: '#ffffff', fontSizeAdjust: 0, bold: true, fontFamily: '"Inter", sans-serif', slides: [{ text: "VISÃO PANORÂMICA.", image: null }] });
    const [floatingData, setFloatingData] = useState({ handle: '@samuelsotero_', overlayOpacity: 0.4, textColor: '#ffffff', fontSizeAdjust: 0, bold: true, fontFamily: '"Inter", sans-serif', slides: [{ text: "DADOS FLUTUANTES.", image: null, cardTitle: "KPI", cardValue: "99%" }] });

    // Correction: slides need to be consistent objects, some fields optional
    const [connectedData, setConnectedData] = useState({ handle: '@samuelsotero_', duration: 5000, transition: 'slide', textColor: '#ffffff', overlayOpacity: 0.5, fontSizeAdjust: 0, artStyle: 'default', bold: true, fontFamily: '"Inter", sans-serif', slides: [{ text: "VÍDEO CONECTADO.", image: null, video: null, startTime: 0 }, { text: "TEXTO AUTOMÁTICO.", image: null, video: null, startTime: 5 }] });

    const [tweetCarouselData, setTweetCarouselData] = useState({
        name: 'Samuel Sotero', handle: '@samuelsotero_', profilePic: null, verified: true, artStyle: 'default', background: '#000000', texture: 'grid', textureColor: 'rgba(255,255,255,0.1)', textColor: '#ffffff', fontSizeAdjust: 0, overlayOpacity: 0.4, bold: true, fontFamily: '"Inter", sans-serif',
        slides: [{ text: "A real? Ele vende estilo de vida biohacker.", image: null, video: null, startTime: 0 }, { text: "Branding que transforma gelo em status.", image: null, video: null, startTime: 0 }]
    });

    const tabMap: any = {
        banco: { data: {}, set: () => { } },
        connected: { data: connectedData, set: setConnectedData },
        tweetCarousel: { data: tweetCarouselData, set: setTweetCarouselData },
        series: { data: seriesData, set: setSeriesData },
        twitter: { data: twitterData, set: setTwitterData },
        quote: { data: quoteData, set: setQuoteData },
        lifestyle: { data: lifestyleData, set: setLifestyleData },
        panorama: { data: panoramaData, set: setPanoramaData },
        floating: { data: floatingData, set: setFloatingData }
    };

    const currentData = tabMap[activeTab]?.data || {};
    const setCurrentData = tabMap[activeTab]?.set || (() => { });

    useEffect(() => {
        let interval: any;
        if (isPlaying && activeTab === 'connected') {
            interval = setInterval(() => { setCurrentSlide((prev) => (prev + 1) % (connectedData.slides.length || 1)); }, connectedData.duration);
        }
        return () => clearInterval(interval);
    }, [isPlaying, activeTab, connectedData.duration, connectedData.slides.length]);

    useEffect(() => { setCurrentSlide(0); }, [activeTab]);

    useEffect(() => {
        const slide = tabMap[activeTab]?.data?.slides?.[currentSlide];
        if (videoRef.current && slide?.video && slide.startTime !== undefined) {
            videoRef.current.currentTime = slide.startTime;
        }
    }, [currentSlide, activeTab]);

    const handleRandomStyle = () => {
        const randomFont = FONT_OPTIONS[Math.floor(Math.random() * FONT_OPTIONS.length)].family;
        const randomBase = BACKGROUND_BASES.solid.concat(BACKGROUND_BASES.gradients)[Math.floor(Math.random() * 10)]?.value || '#000';
        if (['lifestyle', 'panorama', 'floating', 'series', 'connected', 'tweetCarousel'].includes(activeTab)) {
            setCurrentData({ ...currentData, fontFamily: randomFont, slides: currentData.slides.map((slide: any) => ({ ...slide, image: userGallery.length > 0 ? userGallery[Math.floor(Math.random() * userGallery.length)] : slide.image })) });
        } else { setCurrentData({ ...currentData, fontFamily: randomFont, background: randomBase }); }
    };

    // --- PERSISTENCE LOGIC ---
    const saveProject = async () => {
        setSaveStatus('saving');
        try {
            const state = {
                twitterData, quoteData, seriesData, lifestyleData,
                panoramaData, floatingData, connectedData, tweetCarouselData,
                activeTab
            };

            const { error } = await supabase.from('projects').insert({
                name: `Project ${new Date().toLocaleString()}`,
                content: state
            });

            if (error) throw error;
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (e) {
            console.error(e);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    const loadLatestProject = async () => {
        setSaveStatus('loading');
        try {
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (error) throw error;
            if (data && data.content) {
                const c = data.content;
                if (c.twitterData) setTwitterData(c.twitterData);
                if (c.quoteData) setQuoteData(c.quoteData);
                if (c.seriesData) setSeriesData(c.seriesData);
                if (c.lifestyleData) setLifestyleData(c.lifestyleData);
                if (c.panoramaData) setPanoramaData(c.panoramaData);
                if (c.floatingData) setFloatingData(c.floatingData);
                if (c.connectedData) setConnectedData(c.connectedData);
                if (c.tweetCarouselData) setTweetCarouselData(c.tweetCarouselData);
                if (c.activeTab) setActiveTab(c.activeTab);
            }
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (e) {
            console.error(e);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    const handleExport = async (type: 'image' | 'video' | 'bulk' = 'image') => {
        setIsExporting(true);

        // Wait for UI to update (hide overlays if needed)
        await new Promise(r => setTimeout(r, 100));

        if (previewRef.current) {
            try {
                if (type === 'bulk' && currentData.slides && currentData.slides.length > 0) {
                    const zip = new JSZip();
                    const originalSlide = currentSlide;

                    for (let i = 0; i < currentData.slides.length; i++) {
                        setCurrentSlide(i);
                        // Reduced timeout for speed, but careful with render cycles
                        await new Promise(r => setTimeout(r, 800));
                        if (previewRef.current) {
                            const dataUrl = await toPng(previewRef.current, { cacheBust: true, pixelRatio: 2 });
                            // format: data:image/png;base64,...
                            const base64Data = dataUrl.split(',')[1];
                            zip.file(`slide-${i + 1}.png`, base64Data, { base64: true });
                        }
                    }

                    // Restore original state
                    setCurrentSlide(originalSlide);

                    const zipContent = await zip.generateAsync({ type: 'blob' });
                    download(zipContent, 'studio-pro-slides.zip');

                } else if (type === 'image') {
                    const dataUrl = await toPng(previewRef.current, { cacheBust: true, pixelRatio: 2 });
                    download(dataUrl, 'studio-pro-export.png');
                } else {
                    // Screen Capture API for video
                    try {
                        const stream = await navigator.mediaDevices.getDisplayMedia({
                            video: { displaySurface: 'browser' },
                            audio: true
                        });

                        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
                        const chunks: any[] = [];

                        mediaRecorder.ondataavailable = (e) => {
                            if (e.data.size > 0) chunks.push(e.data);
                        };

                        mediaRecorder.onstop = () => {
                            const blob = new Blob(chunks, { type: 'video/webm' });
                            download(blob, 'studio-pro-export.webm');
                            stream.getTracks().forEach(track => track.stop()); // Stop sharing
                        };

                        mediaRecorder.start();
                        alert("Gravação iniciada! Selecione a aba 'Studio Pro' e clique em 'Interromper compartilhamento' (ou Stop Sharing) no navegador quando quiser finalizar o vídeo.");

                    } catch (err) {
                        console.error("Screen Capture Error:", err);
                        alert("Erro ao  capturar vídeo ou permissão negada.");
                    }
                }
            } catch (err) {
                console.error(err);
                alert("Erro ao exportar");
            }
        }

        setIsExporting(false);
    };

    return (
        <div className="flex flex-col md:flex-row h-screen bg-[#08080a] text-slate-200 overflow-hidden font-sans selection:bg-blue-500/30">
            <style dangerouslySetInnerHTML={{
                __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&family=Montserrat:wght@400;700;900&family=Playfair+Display:ital,wght@0,700;1,700&family=Space+Grotesk:wght@700&family=Outfit:wght@400;700;900&display=swap');
        @keyframes progress { from { width: 0%; } to { width: 100%; } }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .animate-progress { animation: progress linear forwards; }
        .animate-scene-slide { animation: slideIn 0.6s cubic-bezier(0.23, 1, 0.32, 1) forwards; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .animate-float { animation: float 3s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      `}} />

            <aside className="order-3 md:order-1 w-full h-auto md:w-20 md:h-full bg-[#0d0d12] border-t md:border-t-0 md:border-r border-white/5 flex flex-row md:flex-col items-center py-2 md:py-8 z-30 overflow-x-auto md:overflow-visible shrink-0 relative">
                <Zap size={24} className="hidden md:block mb-10 animate-pulse cursor-pointer flex-shrink-0 text-blue-500" onClick={() => setActiveTab('banco')} />
                <nav className="w-full h-full flex flex-row md:flex-col flex-1 gap-2 md:gap-0 px-4 md:px-0 md:space-y-1 items-center md:items-stretch overflow-x-auto md:overflow-y-auto scrollbar-hide md:pb-12">
                    <SidebarItem icon={Library} label="Banco Mídia" active={activeTab === 'banco'} onClick={() => setActiveTab('banco')} />
                    <SidebarItem icon={MessageSquare} label="C. Tweet" active={activeTab === 'tweetCarousel'} onClick={() => { setActiveTab('tweetCarousel'); setCurrentSlide(0); }} />
                    <SidebarItem icon={Clapperboard} label="Vídeo Full" active={activeTab === 'connected'} onClick={() => { setActiveTab('connected'); setCurrentSlide(0); }} />
                    <SidebarItem icon={LayersIcon} label="Série" active={activeTab === 'series'} onClick={() => { setActiveTab('series'); setCurrentSlide(0); }} />
                    <SidebarItem icon={Camera} label="Lifestyle" active={activeTab === 'lifestyle'} onClick={() => { setActiveTab('lifestyle'); setCurrentSlide(0); }} />
                    <SidebarItem icon={MoveHorizontal} label="Panorama" active={activeTab === 'panorama'} onClick={() => { setActiveTab('panorama'); setCurrentSlide(0); }} />
                    <SidebarItem icon={Activity} label="Floating" active={activeTab === 'floating'} onClick={() => { setActiveTab('floating'); setCurrentSlide(0); }} />
                    <SidebarItem icon={Twitter} label="Tweet" active={activeTab === 'twitter'} onClick={() => setActiveTab('twitter')} />
                    <SidebarItem icon={QuoteIcon} label="Frase" active={activeTab === 'quote'} onClick={() => setActiveTab('quote')} />
                </nav>
            </aside>

            <main className="order-1 md:order-2 flex-1 flex flex-col md:flex-row overflow-hidden relative">
                <section className="order-2 md:order-1 w-full md:w-[440px] h-1/2 md:h-full bg-[#0d0d12]/95 backdrop-blur-2xl border-t md:border-t-0 md:border-r border-white/5 flex flex-col overflow-hidden shadow-2xl z-20">
                    <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/40">
                        <div className="flex items-center gap-2"><Sparkles size={16} className="text-blue-500" /><h1 className="text-base font-black italic text-white tracking-tighter uppercase">Studio Pro v20.1</h1></div>
                        <div className="flex gap-2">
                            <button onClick={saveProject} className="p-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 rounded-lg transition-colors" title="Salvar na Nuvem">
                                {saveStatus === 'saving' ? <Loader size={14} className="animate-spin" /> : <Cloud size={14} />}
                            </button>
                            <button onClick={loadLatestProject} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors" title="Carregar Último">
                                {saveStatus === 'loading' ? <Loader size={14} className="animate-spin" /> : <CloudLightning size={14} />}
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 scrollbar-hide pb-24">
                        {activeTab === 'banco' && <GalleryModule userGallery={userGallery} setUserGallery={setUserGallery} videoGallery={videoGallery} setVideoGallery={setVideoGallery} />}
                        {activeTab === 'twitter' && <TwitterModule data={twitterData} setData={setTwitterData} />}
                        {activeTab === 'quote' && <QuoteModule data={quoteData} setData={setQuoteData} />}
                        {activeTab === 'tweetCarousel' && <TweetCarouselModule data={tweetCarouselData} setData={setTweetCarouselData} />}

                        {(['connected', 'tweetCarousel', 'series', 'lifestyle', 'panorama', 'floating'].includes(activeTab)) && (
                            <CarouselConfigModule data={currentData} setData={setCurrentData} currentSlide={currentSlide} setCurrentSlide={setCurrentSlide} onRandom={handleRandomStyle} userGallery={userGallery} videoGallery={videoGallery} setVideoGallery={setVideoGallery} title={`Configurar Slides`} icon={LayersIcon} activeTab={activeTab} />
                        )}

                        {activeTab !== 'banco' && (
                            <div className="pt-6 border-t border-white/5 space-y-8">
                                <ControlSection title="Identidade Visual" icon={Palette}>
                                    <div className="flex flex-col gap-4">
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-1">Tipografia & Estilo</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => setCurrentData({ ...currentData, fontSizeAdjust: (currentData.fontSizeAdjust || 0) - 1 })} className="flex-1 bg-slate-900 border border-slate-800 hover:border-blue-500 p-3 rounded-xl transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"><Minus size={14} /> A-</button>
                                                <button onClick={() => setCurrentData({ ...currentData, fontSizeAdjust: (currentData.fontSizeAdjust || 0) + 1 })} className="flex-1 bg-slate-900 border border-slate-800 hover:border-blue-500 p-3 rounded-xl transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"><PlusIcon size={14} /> A+</button>
                                                <button onClick={() => setCurrentData({ ...currentData, bold: !currentData.bold })} className={`p-3 rounded-xl border transition-all flex items-center justify-center ${currentData.bold ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}><Bold size={16} /></button>
                                            </div>
                                        </div>
                                        {['twitter', 'series', 'connected', 'tweetCarousel', 'quote'].includes(activeTab) && (
                                            <div className="grid grid-cols-6 gap-2 mb-2">
                                                {ART_PRESETS.map((p) => { const IconComp = p.icon; return (<button key={p.id} onClick={() => setCurrentData({ ...currentData, artStyle: p.id })} className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all ${currentData.artStyle === p.id ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800'}`}><IconComp size={16} /></button>); })}
                                            </div>
                                        )}
                                    </div>
                                    <FontSelector value={currentData.fontFamily} onChange={(v: any) => setCurrentData({ ...currentData, fontFamily: v })} />
                                    {['twitter', 'quote', 'series', 'connected', 'tweetCarousel'].includes(activeTab) && (
                                        <div className="space-y-6 mt-6">
                                            <div className="grid grid-cols-6 gap-2">{BACKGROUND_BASES.solid.concat(BACKGROUND_BASES.gradients).map((b, i) => (<button key={i} onClick={() => setCurrentData({ ...currentData, background: b.value })} className={`aspect-square rounded-lg border-2 ${currentData.background === b.value ? 'border-blue-500 scale-110 shadow-lg' : 'border-slate-800'}`} style={{ background: b.value }} />))}</div>
                                            <div className="grid grid-cols-4 gap-2">
                                                {TEXTURE_OPTIONS.map(opt => (<button key={opt.id} onClick={() => setCurrentData({ ...currentData, texture: opt.id })} className={`p-2 rounded-xl border text-[9px] font-black uppercase truncate transition-all ${currentData.texture === opt.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-900 border-slate-800'}`}>{opt.name}</button>))}
                                            </div>
                                            <ColorInput label="Cor Textura" value={currentData.textureColor || 'rgba(255,255,255,0.1)'} onChange={(v: any) => setCurrentData({ ...currentData, textureColor: v })} />
                                        </div>
                                    )}
                                    {currentData.overlayOpacity !== undefined && (<input type="range" min="0" max="1" step="0.01" className="w-full accent-blue-500 mt-4" value={currentData.overlayOpacity} onChange={(e) => setCurrentData({ ...currentData, overlayOpacity: parseFloat(e.target.value) })} />)}
                                    <div className="mt-4"><ColorInput label="Cor Fonte" value={currentData.textColor || '#ffffff'} onChange={(v: any) => setCurrentData({ ...currentData, textColor: v })} /></div>
                                </ControlSection>
                            </div>
                        )}
                    </div>
                    <div className="p-6 border-t border-white/5 bg-black/20 absolute bottom-0 w-full backdrop-blur-md flex gap-2">
                        <button onClick={() => handleExport('image')} disabled={isExporting} className="flex-1 py-4 bg-blue-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-blue-500 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2">
                            {isExporting ? <Loader size={16} className="animate-spin" /> : <Download size={16} />}
                            Img
                        </button>
                        {currentData.slides && currentData.slides.length > 1 && (
                            <button onClick={() => handleExport('bulk')} disabled={isExporting} className="flex-1 py-4 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-indigo-500 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2">
                                {isExporting ? <Loader size={16} className="animate-spin" /> : <LayersIcon size={16} />}
                                Todos
                            </button>
                        )}
                        <button onClick={() => handleExport('video')} disabled={isExporting} className="flex-1 py-4 bg-white/10 border border-white/10 text-white text-xs font-black uppercase rounded-2xl hover:bg-white/20 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2">
                            <VideoIcon size={16} />
                            Vídeo
                        </button>
                    </div>
                </section>

                <section className="order-1 md:order-2 flex-1 bg-[#050507] flex flex-col items-center justify-center p-4 md:p-12 relative overflow-hidden h-1/2 md:h-full">
                    {activeTab === 'connected' && (<button onClick={() => setIsPlaying(!isPlaying)} className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-8 py-3 bg-white text-black rounded-full font-black uppercase text-xs shadow-2xl transition-all">{isPlaying ? <><Pause size={16} /> Pausar Preview</> : <><Play size={16} /> Assistir Vídeo Full</>}</button>)}

                    <div className={`relative flex-shrink-0 transition-all duration-500 ${activeTab === 'connected' ? 'w-[405px] h-[720px]' : 'w-[540px] h-[720px]'} scale-[0.4] sm:scale-[0.5] md:scale-[0.6] lg:scale-[0.8] xl:scale-[0.9] 2xl:scale-100 shadow-[0_80px_160px_-40px_rgba(0,0,0,1)] origin-center`}>
                        <div ref={previewRef} className="w-full h-full overflow-hidden relative border border-white/10 bg-black flex flex-col items-center justify-center" style={{ fontFamily: currentData.fontFamily }}>

                            <PostBackground data={currentData} slideImage={currentData.slides?.[currentSlide]?.image} slideVideo={currentData.slides?.[currentSlide]?.video} videoRef={videoRef} hideMedia={activeTab === 'tweetCarousel'} />

                            <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-8">
                                {activeTab === 'tweetCarousel' ? (
                                    <div className="w-full h-full flex flex-col justify-center items-center py-6 px-4 gap-8">
                                        <div className={`w-full p-10 rounded-[3.5rem] shadow-2xl transition-all duration-500 overflow-hidden shrink-0 ${ART_PRESETS.find(p => p.id === tweetCarouselData.artStyle)?.card}`}>
                                            <div className="flex gap-5 mb-6">
                                                <div className="w-14 h-14 rounded-full bg-current/10 border border-current/20 flex items-center justify-center overflow-hidden shrink-0">{tweetCarouselData.profilePic ? <img src={tweetCarouselData.profilePic} className="w-full h-full object-cover" /> : <User size={26} />}</div>
                                                <div className="flex-1 min-w-0 text-left"><div className="flex items-center gap-2 font-black text-xl truncate" style={{ color: tweetCarouselData.textColor }}>{tweetCarouselData.name} {tweetCarouselData.verified && <VerifiedBadge size={20} />}</div><div className="opacity-60 text-sm" style={{ color: tweetCarouselData.textColor }}>{tweetCarouselData.handle}</div></div>
                                                <TwitterXIcon className="shrink-0" size={28} style={{ color: tweetCarouselData.textColor, opacity: 0.8 }} />
                                            </div>
                                            <p className={`leading-tight break-words text-left whitespace-pre-line ${tweetCarouselData.bold ? 'font-black' : 'font-normal'}`} style={{ fontSize: getDynamicFontSize(tweetCarouselData.slides[currentSlide]?.text || '', 'tweetCarousel', tweetCarouselData.fontSizeAdjust), color: tweetCarouselData.textColor }}>{tweetCarouselData.slides[currentSlide]?.text || ''}</p>
                                            {(tweetCarouselData.slides[currentSlide]?.image || tweetCarouselData.slides[currentSlide]?.video) && (
                                                <div className="mt-6 rounded-[2.5rem] overflow-hidden border border-current/10 aspect-video bg-black/20 shadow-inner shrink-0">{tweetCarouselData.slides[currentSlide]?.video ? (<video src={tweetCarouselData.slides[currentSlide].video as any} className="w-full h-full object-cover" autoPlay loop muted />) : (<img src={tweetCarouselData.slides[currentSlide].image as any} className="w-full h-full object-cover" />)}</div>
                                            )}
                                        </div>
                                        <div className="w-full flex flex-col items-center gap-4 shrink-0 z-20">
                                            <div className="flex gap-2">{tweetCarouselData.slides.map((_, i) => <div key={i} className={`h-1 rounded-full ${currentSlide === i ? 'w-10 bg-white shadow-xl' : 'w-2 bg-white/20'}`} />)}</div>
                                            <div className="h-[2px] w-8 bg-current opacity-20" style={{ backgroundColor: tweetCarouselData.textColor }} /><span className="text-[12px] font-black uppercase tracking-[0.5em] font-mono" style={{ color: tweetCarouselData.textColor }}>{tweetCarouselData.handle}</span>
                                        </div>
                                    </div>
                                ) : activeTab === 'connected' || activeTab === 'series' || activeTab === 'lifestyle' ? (
                                    <div className="w-full h-full flex flex-col justify-center items-center py-6 px-4 gap-8">
                                        {isPlaying && activeTab === 'connected' && (<div className="absolute top-0 left-0 w-full h-1.5 bg-white/10 z-40"><div key={currentSlide} className="h-full bg-blue-500 animate-progress" style={{ animationDuration: `${connectedData.duration}ms` }} /></div>)}
                                        <div className={`w-full p-10 rounded-[3.5rem] flex flex-col items-center justify-center text-center overflow-hidden transition-all duration-500 shrink-0 ${currentData.artStyle ? ART_PRESETS.find(p => p.id === currentData.artStyle)?.card : ''}`}>
                                            <h2 key={currentSlide} className={`uppercase tracking-tighter drop-shadow-2xl break-words w-full whitespace-pre-line ${activeTab === 'connected' ? 'animate-scene-slide' : ''} ${currentData.bold ? 'font-black' : 'font-normal'}`} style={{ fontSize: getDynamicFontSize(currentData.slides[currentSlide]?.text || '', activeTab, currentData.fontSizeAdjust), color: currentData.textColor }}>{currentData.slides[currentSlide]?.text || ''}</h2>
                                        </div>
                                        <div className="w-full flex flex-col items-center gap-4 shrink-0 z-20">
                                            <div className="flex gap-2">{currentData.slides?.map((_: any, i: any) => <div key={i} className={`h-1 rounded-full ${currentSlide === i ? 'w-10 bg-white shadow-xl' : 'w-2 bg-white/20'}`} />)}</div>
                                            <div className="h-[2px] w-8 bg-current opacity-20" style={{ backgroundColor: currentData.textColor }} /><span className="text-[12px] font-black uppercase tracking-[0.5em] font-mono" style={{ color: currentData.textColor }}>{currentData.handle}</span>
                                        </div>
                                    </div>
                                ) : activeTab === 'panorama' ? (
                                    <div className="absolute inset-0 w-full h-full overflow-hidden flex flex-col items-center justify-center">
                                        <div className="w-[200%] h-full flex transition-transform duration-700" style={{ transform: `translateX(-${currentSlide % 2 === 0 ? 0 : 50}%)` }}><img src={(panoramaData.slides[currentSlide]?.image || panoramaData.slides[0]?.image) as any} className="w-full h-full object-cover" /></div>
                                        <div className="absolute inset-0 bg-black/40" style={{ opacity: panoramaData.overlayOpacity }}></div>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center px-16 z-10">
                                            <h2 className={`text-white uppercase text-center break-words w-full whitespace-pre-line ${panoramaData.bold ? 'font-black' : 'font-normal'}`} style={{ fontSize: getDynamicFontSize(panoramaData.slides[currentSlide]?.text || '', 'panorama', panoramaData.fontSizeAdjust), color: panoramaData.textColor }}>{panoramaData.slides[currentSlide]?.text || ''}</h2>
                                        </div>
                                    </div>
                                ) : activeTab === 'floating' ? (
                                    <div className="relative z-10 w-full h-full flex flex-col justify-center px-12 gap-8 overflow-hidden text-center">
                                        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl animate-float mx-auto shadow-2xl flex items-center gap-4 w-max">
                                            <Activity size={24} className="text-blue-500" /><div className="text-white font-black"><p className="text-[8px] opacity-60 uppercase">{floatingData.slides[currentSlide]?.cardTitle || 'INFO'}</p><p className="text-lg">{floatingData.slides[currentSlide]?.cardValue || '0%'}</p></div>
                                        </div>
                                        <h2 className={`text-white uppercase tracking-tighter break-words w-full whitespace-pre-line ${floatingData.bold ? 'font-black' : 'font-normal'}`} style={{ fontSize: getDynamicFontSize(floatingData.slides[currentSlide]?.text || '', 'floating', floatingData.fontSizeAdjust), color: floatingData.textColor }}>{floatingData.slides[currentSlide]?.text || ''}</h2>
                                    </div>
                                ) : activeTab === 'twitter' ? (
                                    <div className={`w-full p-12 rounded-[3.5rem] shadow-2xl ${ART_PRESETS.find(p => p.id === twitterData.artStyle)?.card}`}>
                                        <div className="flex gap-5 mb-8">
                                            <div className="w-16 h-16 rounded-full bg-current/10 border border-current/20 flex items-center justify-center overflow-hidden shrink-0">{twitterData.profilePic ? <img src={twitterData.profilePic} className="w-full h-full object-cover" /> : <User size={30} />}</div>
                                            <div className="flex-1 min-w-0 text-left"><div className="flex items-center gap-2 font-black text-2xl truncate" style={{ color: twitterData.textColor }}>{twitterData.name} {twitterData.verified && <VerifiedBadge size={22} />}</div><div className="opacity-60 text-lg text-left" style={{ color: twitterData.textColor }}>{twitterData.handle}</div></div>
                                            {/* FIX: PASSARINHO AGORA SEGUE A COR DA FONTE */}
                                            <TwitterXIcon className="shrink-0" size={32} style={{ color: twitterData.textColor, opacity: 0.8 }} />
                                        </div>
                                        <p className={`leading-tight break-words w-full text-left whitespace-pre-line ${twitterData.bold ? 'font-black' : 'font-normal'}`} style={{ fontSize: getDynamicFontSize(twitterData.content || '', 'twitter', twitterData.fontSizeAdjust), color: twitterData.textColor }}>{twitterData.content || ''}</p>
                                    </div>
                                ) : activeTab === 'quote' ? (
                                    <div className="w-full h-full flex flex-col p-16 justify-center items-center relative transition-all duration-500">
                                        <div className="flex-1 flex flex-col items-center justify-center relative w-full">
                                            {quoteData.layout === 'swiss' && <div className="absolute top-0 left-0 w-full border-t-[12px] border-current pt-16" style={{ borderColor: quoteData.textColor }} />}
                                            {quoteData.layout === 'magazine' && <span className="absolute top-4 left-4 text-[22rem] font-serif opacity-10 select-none leading-none z-0" style={{ color: quoteData.textColor }}>“</span>}
                                            <h2 className={`uppercase break-words w-full whitespace-pre-line ${quoteData.italic ? 'italic' : ''} ${quoteData.bold ? 'font-black' : 'font-normal'}`} style={{ textAlign: quoteData.align as any, fontSize: getDynamicFontSize(quoteData.content || '', 'quote', quoteData.fontSizeAdjust, quoteData.layout), color: quoteData.textColor }}>{quoteData.content || ''}</h2>
                                        </div>
                                        <div className="mt-12 flex flex-col items-center shrink-0"><div className="h-1.5 w-20 bg-white/40 mb-5 rounded-full" style={{ backgroundColor: `${quoteData.textColor}40` }} /><span className="text-2xl font-black uppercase tracking-[0.5em]" style={{ color: quoteData.textColor }}>{quoteData.author || 'Autor'}</span></div>
                                    </div>
                                ) : activeTab === 'banco' && (
                                    <div className="text-center p-12 border-4 border-white/5 rounded-[4rem] animate-pulse">
                                        <Library size={80} className="mx-auto mb-8 text-blue-500/20" />
                                        <h2 className="text-3xl font-black uppercase italic text-white/40">Gestor de Mídia</h2>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
