import React, { useState, useEffect } from 'react';
import Link from '../components/common/LocalizedLink';
import { useParams } from 'react-router-dom';

import { useTranslation } from 'react-i18next';
import { Copy, Check, X, Cpu, Tag, Layers, Calendar, ChevronRight, Share2, Info, Flame } from 'lucide-react';
import { usePromptDetail } from '../hooks/usePromptDetail';
import SEOHead from '../components/seo/SEOHead';
import SiteHeader from '../components/layout/SiteHeader';
import Footer from '../components/layout/Footer';
import AdUnit from '../components/ads/AdUnit';
import { ADSENSE_SLOTS } from '../lib/adsense';
import PromptCard from '../components/PromptCard';
import ImageWithSkeleton from '../components/common/ImageWithSkeleton';
import PromptDetailSkeleton from '../components/detail/PromptDetailSkeleton';
import { Category, Prompt } from '../types';
import { fetchStaticIndex, mapStaticToListPrompt } from '../lib/staticData';
import { categoryEditorial, categoryEditorialFallback } from '../data/categoryEditorial';
import promptEditorials from '../data/promptEditorials.json';
import { getGuidesForPrompt } from '../data/guides.js';

// Import-time provenance tags are not user-facing keywords.
const PROVENANCE_TAG_BLOCKLIST = /^(imported|nano\s*banana|ai\s*art|video|ai-video|seedance[\s-]*2(\.0)?|seedance)$/i;
const isDisplayTag = (tag: string) => {
    const value = String(tag || '').trim();
    return value !== '__noindex' && value !== '__index' && !PROVENANCE_TAG_BLOCKLIST.test(value);
};
const isNoindexPrompt = (prompt: Prompt) => {
    const tags = Array.isArray(prompt.tags) ? prompt.tags.map((tag) => String(tag || '').trim()) : [];
    return (Boolean(prompt.sourceLink) && !tags.includes('__index')) || tags.includes('__noindex');
};

const PromptDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    
    // Fetch specific prompt detail
    const { prompt, loading: detailLoading, error: detailError } = usePromptDetail(id);
    
    const { t, i18n } = useTranslation();
    const [copied, setCopied] = useState(false);
    const [showFullImage, setShowFullImage] = useState(false);
    const [relatedPrompts, setRelatedPrompts] = useState<Prompt[]>([]);
    
    // Local state for copy count to show instant update
    const [localCopyCount, setLocalCopyCount] = useState<number | undefined>(undefined);

    const getCategoryKey = (category: string) => {
        const trimmed = String(category || '').trim();
        const matchKey = Object.keys(Category).find(
            key => Category[key as keyof typeof Category] === trimmed
        );
        if (matchKey) return matchKey;
        return trimmed
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '');
    };
    
    // Sync local count when prompt loads
    useEffect(() => {
        if (prompt && prompt.copyCount !== undefined) {
            setLocalCopyCount(prompt.copyCount);
        }
    }, [prompt]);

    // Fetch related prompts when prompt is loaded
    useEffect(() => {
        if (!prompt) return;
        
        const fetchRelated = async () => {
            try {
                const index = await fetchStaticIndex();
                if (index) {
                    const related = index
                        .filter((entry) => entry.category === prompt.category && entry.id !== prompt.id)
                        .map((entry) => mapStaticToListPrompt(entry, i18n.language))
                        .sort(() => Math.random() - 0.5)
                        .slice(0, 4);
                    setRelatedPrompts(related);
                    return;
                }
                // Fallback for dev / missing build artifacts.
                const res = await fetch(`/api/prompts?category=${encodeURIComponent(prompt.category)}&limit=5&sort=random`);
                if (res.ok) {
                    const data = await res.json();
                    const filtered = (data.prompts || [])
                        .filter((p: Prompt) => p.id !== prompt.id)
                        .slice(0, 4);
                    setRelatedPrompts(filtered);
                }
            } catch (err) {
                console.error('Failed to fetch related prompts', err);
            }
        };

        fetchRelated();
    }, [prompt, i18n.language]);

    const copyPrompt = () => {
        if (prompt) {
            navigator.clipboard.writeText(prompt.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            
            // Optimistic update
            setLocalCopyCount((prev: number | undefined) => (prev || 0) + 1);
            
            // Send increment request silently
            fetch(`/api/increment-copy?id=${prompt.id}`, { method: 'POST' })
                .catch(err => console.error('Failed to increment copy count', err));
        }
    };

    // Show loading if fetching detail
    if (detailLoading) {
        return <PromptDetailSkeleton />;
    }

    if (!prompt || detailError) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] gap-6 text-center px-4">
                <h2 className="text-4xl font-black uppercase italic">{t('promptDetail.notFound')}</h2>
                <p className="text-slate-600 max-w-md">{t('promptDetail.movedOrDeleted')}</p>
                <Link to="/" className="px-8 py-3 bg-black text-white font-bold uppercase tracking-wide hover:bg-[#FF4D4D] transition-colors border-[3px] border-transparent hover:border-black">
                    {t('promptDetail.returnToLibrary')}
                </Link>
            </div>
        );
    }

    // Helper to get absolute image URL
    const getImageUrl = (url?: string) => {
        if (!url) return "";
        if (url.startsWith('http')) return url;
        return `https://pentaprompt.com${url}`;
    };

    // Helper to format date
    const formatDisplayDate = (dateStr?: string) => {
        const isZh = i18n.language.startsWith('zh');
        const fallback = isZh ? "今日更新" : "Updated Today";
        
        if (!dateStr) return fallback;
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return fallback;
            
            const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
            const formatted = date.toLocaleDateString(isZh ? 'zh-CN' : 'en-US', options);
            
            // Return "Added on [Date]"
            return t('promptDetail.addedOn', { date: formatted });
        } catch (e) {
            return fallback;
        }
    };

    // JSON-LD for SEO
    const safeTags = (Array.isArray(prompt.tags) ? prompt.tags : []).filter(isDisplayTag);
    const categoryLabel = t(`categories.${getCategoryKey(String(prompt.category))}`, {
        defaultValue: String(prompt.category)
    });
    const tagSummary = safeTags.slice(0, 3).join(', ') || t('promptDetail.editorial.generalTagFallback');
    const promptEditorial = (promptEditorials.items as Array<{ id: string; en?: { sections?: Array<{ heading: string; paragraphs?: string[]; steps?: string[]; bullets?: string[] }> }; zh?: { sections?: Array<{ heading: string; paragraphs?: string[]; steps?: string[]; bullets?: string[] }> } }>).find((item) => String(item.id) === String(prompt.id));
    const promptEditorialSections = (i18n.language.startsWith('zh') ? promptEditorial?.zh : promptEditorial?.en)?.sections || [];
    const promptGuides = getGuidesForPrompt(prompt.id).slice(0, 8);
    const editorialSections: Array<{ key: 'scenario' | 'sampleInput' | 'sampleOutput'; content: string }> = [
        {
            key: 'scenario',
            content: t('promptDetail.editorial.scenarioText', {
                category: categoryLabel,
                tags: tagSummary
            })
        },
        {
            key: 'sampleInput',
            content: t('promptDetail.editorial.sampleInputText', {
                title: prompt.title
            })
        },
        {
            key: 'sampleOutput',
            content: t('promptDetail.editorial.sampleOutputText', {
                category: categoryLabel
            })
        }
    ];
    const editorialNotes: string[] = [
        t('promptDetail.editorial.note1'),
        t('promptDetail.editorial.note2'),
        t('promptDetail.editorial.note3')
    ];
    const categoryContext = (categoryEditorial[String(prompt.category)] || categoryEditorialFallback)[i18n.language.startsWith('zh') ? 'zh' : 'en'];

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": prompt.title,
        "headline": prompt.title,
        "description": prompt.description,
        "image": getImageUrl(prompt.previewImageUrl),
        "genre": prompt.category,
        "keywords": safeTags.join(", "),
        "datePublished": prompt.createdAt || "2024-01-01",
        "author": {
            "@type": "Organization",
            "name": "PentaPrompt",
            "url": "https://pentaprompt.com"
        }

    };

    return (
        <>
            <SEOHead
                title={`${prompt.title} - PentaPrompt`}
                description={prompt.description}
                keywords={safeTags.slice(0, 8).join(", ")}
                image={getImageUrl(prompt.previewImageUrl)}
                url={`https://pentaprompt.com/prompt/${prompt.id}`}
                type="article"
                noindex={isNoindexPrompt(prompt)}
                structuredData={jsonLd}
            />

            <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 pb-32">

                <SiteHeader />

                {/* Breadcrumbs */}
                <div className="bg-white border-b-[2px] border-black">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 h-11 flex items-center">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 overflow-hidden">
                            <Link to="/" className="hover:text-black flex items-center gap-1 shrink-0 transition-colors">
                                <Layers size={14} strokeWidth={2.5} /> {t('nav.prompts')}
                            </Link>
                            <ChevronRight size={12} className="shrink-0 text-slate-300" />
                            <Link
                                to={`/?category=${getCategoryKey(String(prompt.category))}`}
                                className="hover:text-black shrink-0 transition-colors"
                            >
                                {t(`categories.${getCategoryKey(String(prompt.category))}`)}
                            </Link>
                            <ChevronRight size={12} className="shrink-0 text-slate-300" />
                            <span className="text-black truncate normal-case">{prompt.title}</span>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                    <div className="flex flex-col lg:flex-row gap-12 items-start">

                        {/* 2. Main Content (Left) */}
                        <div className="flex-1 min-w-0 space-y-10">

                            {/* Header Section */}
                            <div>
                                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase italic tracking-tighter leading-[0.95] mb-6 text-black">
                                    {prompt.title}
                                </h1>

                                <div className="flex flex-wrap gap-3">
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-black text-white text-xs font-bold uppercase tracking-wider">
                                        <Calendar size={12} /> {formatDisplayDate(prompt.createdAt)}
                                    </span>
                                    {prompt.model && (
                                        <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border-[2px] border-black text-xs font-bold uppercase tracking-wider">
                                            <Cpu size={14} /> {prompt.model}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Hero Image */}
                            {prompt.previewImageUrl && (
                                <div className="w-full bg-white border-[3px] border-black p-1 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                                    <div className="relative group w-full">
                                        <ImageWithSkeleton
                                            src={prompt.previewImageUrl}
                                            alt={prompt.title}
                                            aspectRatio="aspect-video md:aspect-[2/1]"
                                        />
                                        <button
                                            onClick={() => setShowFullImage(true)}
                                            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-zoom-in z-20"
                                        >
                                            <div className="bg-white text-black px-4 py-2 font-bold uppercase text-sm border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all">
                                                {t('promptDetail.viewFullSize')}
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div className="prose prose-lg md:prose-xl max-w-none text-slate-800 leading-relaxed font-medium">
                                <p>{prompt.description}</p>
                            </div>

                            {/* Prompt Code Block (The Core) */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-black uppercase italic tracking-tight flex items-center gap-2">
                                        <div className="w-3 h-6 bg-[#8B5CF6]"></div> {t('promptDetail.promptContent')}
                                    </h3>
                                    <div className="flex items-center gap-3">
                                        {/* Copy Count Badge */}
                                        {localCopyCount === undefined ? (
                                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#FACC15] border-2 border-black text-xs font-black uppercase tracking-wider text-black">
                                                <Flame size={12} fill="black" />
                                                <span className="inline-block w-10 h-3 bg-black opacity-20 animate-pulse"></span>
                                            </div>
                                        ) : (
                                            localCopyCount > 0 && (
                                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#FACC15] border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs font-black uppercase tracking-wider text-black" title={t('promptDetail.totalCopies')}>
                                                    <Flame size={12} fill="black" />
                                                    {localCopyCount.toLocaleString()} <span className="ml-0.5 opacity-80 text-[10px]">{t('promptDetail.copies')}</span>
                                                </div>
                                            )
                                        )}
                                        
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                            {prompt.content.length} {t('promptDetail.characters')}
                                        </span>
                                    </div>
                                </div>

                                <div className="relative group rounded-xl overflow-hidden border-[3px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-[#1e1e1e]">
                                    {/* Code Header */}
                                    <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-[#404040]">
                                        <div className="flex gap-1.5">
                                            <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                                            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                                            <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                                        </div>
                                        <button
                                            onClick={copyPrompt}
                                            className="text-white/70 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                                        >
                                            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                                            {copied ? t('promptDetail.copied') : t('promptDetail.copyRaw')}
                                        </button>
                                    </div>

                                    <div className="p-6 md:p-8 overflow-x-auto">
                                        <pre className="font-mono text-sm md:text-base leading-loose text-[#d4d4d4] whitespace-pre-wrap font-medium">
                                            {prompt.content}
                                        </pre>
                                    </div>
                                </div>
                            </div>

                            {/* Chinese Translation Block */}
                            {prompt.chineseContent && prompt.chineseContent.trim() !== prompt.content.trim() && (
                                <div className="mt-6">
                                    <h3 className="text-lg font-black uppercase italic tracking-tight flex items-center gap-2 mb-3">
                                        <div className="w-3 h-6 bg-[#FF4D4D]"></div> {t('card.chineseTranslation')}
                                    </h3>
                                    <div className="rounded-xl overflow-hidden border-[3px] border-black bg-[#F8FAFC]">
                                        <div className="p-6 md:p-8 overflow-x-auto">
                                            <pre className="font-mono text-sm md:text-base leading-loose text-slate-700 whitespace-pre-wrap font-medium">
                                                {prompt.chineseContent}
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <section className="space-y-5">
                                <div className="bg-white border-[3px] border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                    <h4 className="text-sm font-black uppercase tracking-widest text-slate-500">
                                        {t('promptDetail.categoryContext')}
                                    </h4>
                                    <p className="mt-3 text-sm md:text-base font-medium leading-relaxed text-slate-800">
                                        {categoryContext}
                                    </p>
                                </div>
                            </section>

                            {/* Ad Unit In-Content */}
                            <AdUnit
                                className="my-10"
                                slotId={ADSENSE_SLOTS.promptDetailInline}
                                label={t('common.sponsored')}
                            />

                            {/* Usage Instructions */}
                            {prompt.usage && (() => {
                                // Try to split by known headers
                                const zhHeader = "### Chinese Tips (中文建议)";
                                const enHeader = "### English Tips";
                                
                                const hasStructuredTips = prompt.usage.includes(zhHeader) && prompt.usage.includes(enHeader);
                                
                                if (hasStructuredTips) {
                                    // Parse content
                                    const parts = prompt.usage.split(enHeader);
                                    const zhContent = parts[0].replace(zhHeader, "").trim();
                                    const enContent = parts[1].trim();

                                    // Determine which to show based on language
                                    const currentLang = i18n.language;
                                    const showZh = currentLang.startsWith('zh');
                                    const showEn = !showZh; // Default to English for others
                                    
                                    return (
                                        <div className="space-y-8 mt-10">
                                            {/* Chinese Tips Box */}
                                            {showZh && (
                                                <div className="bg-[#FEF9C3] border-[3px] border-black p-6 relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                                    <div className="absolute -top-3 -left-3 bg-black text-[#FEF9C3] px-3 py-1 font-black uppercase text-xs tracking-widest border-[2px] border-[#FEF9C3]">
                                                        {t('card.chineseTranslation') || 'Chinese Tips'}
                                                    </div>
                                                    <p className="font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
                                                        {zhContent}
                                                    </p>
                                                </div>
                                            )}

                                            {/* English Tips Box */}
                                            {showEn && (
                                                <div className="bg-[#E0F2FE] border-[3px] border-black p-6 relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                                    <div className="absolute -top-3 -left-3 bg-black text-[#E0F2FE] px-3 py-1 font-black uppercase text-xs tracking-widest border-[2px] border-[#E0F2FE]">
                                                        English Tips
                                                    </div>
                                                    <p className="font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
                                                        {enContent}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                // Fallback for plain text usage
                                return (
                                    <div className="bg-[#FEF9C3] border-[3px] border-black p-6 relative mt-10 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                        <div className="absolute -top-3 -left-3 bg-black text-[#FEF9C3] px-3 py-1 font-black uppercase text-xs tracking-widest border-[2px] border-[#FEF9C3]">
                                            {t('promptDetail.tipsAndTricks')}
                                        </div>
                                        <p className="font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
                                            {prompt.usage}
                                        </p>
                                    </div>
                                );
                            })()}

                            {promptEditorialSections.length > 0 && (
                                <section className="mt-10 space-y-5">
                                    <div className="bg-white border-[3px] border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                        <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
                                            {i18n.language.startsWith('zh') ? '编辑解读' : 'Editorial notes'}
                                        </p>
                                        <h2 className="mt-2 text-2xl font-black uppercase tracking-tight">
                                            {i18n.language.startsWith('zh') ? '为什么这样写，以及怎么把它用好' : 'Why it is written this way, and how to use it well'}
                                        </h2>
                                        <div className="mt-5 space-y-6">
                                            {promptEditorialSections.map((section, index) => (
                                                <div key={index}>
                                                    <h3 className="text-lg font-black tracking-tight">{section.heading}</h3>
                                                    {(section.paragraphs || []).map((paragraph, pIndex) => (
                                                        <p key={pIndex} className="mt-2 text-sm md:text-base font-medium leading-relaxed text-slate-800">{paragraph}</p>
                                                    ))}
                                                    {(section.steps || []).length > 0 && (
                                                        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm md:text-base font-medium leading-relaxed text-slate-800">
                                                            {(section.steps || []).map((step, sIndex) => <li key={sIndex}>{step}</li>)}
                                                        </ol>
                                                    )}
                                                    {(section.bullets || []).length > 0 && (
                                                        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm md:text-base font-medium leading-relaxed text-slate-800">
                                                            {(section.bullets || []).map((bullet, bIndex) => <li key={bIndex}>{bullet}</li>)}
                                                        </ul>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </section>
                            )}

                            {promptGuides.length > 0 && (
                                <section className="mt-10">
                                    <div className="bg-white border-[3px] border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                        <h2 className="text-lg font-black uppercase tracking-tight">
                                            {i18n.language.startsWith('zh') ? '使用这条提示词的指南' : 'Guides using this prompt'}
                                        </h2>
                                        <ul className="mt-4 space-y-3">
                                            {promptGuides.map((guide) => (
                                                <li key={guide.slug}>
                                                    <Link
                                                        to={`/guides/${guide.slug}`}
                                                        className="inline-flex items-start gap-2 text-sm md:text-base font-black leading-snug hover:underline decoration-2 underline-offset-4"
                                                    >
                                                        <span>{i18n.language.startsWith('zh') ? guide.title.zh : guide.title.en}</span>
                                                        <span aria-hidden="true">→</span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* 3. Sticky Sidebar (Right) */}
                        <div className="w-full lg:w-96 shrink-0 lg:sticky lg:top-24 space-y-8">

                            {/* Primary Action Card */}
                            <div className="bg-white border-[3px] border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                                <div className="mb-6">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{t('promptDetail.category')}</p>
                                    <Link
                                        to={`/?category=${getCategoryKey(String(prompt.category))}`}
                                        className="text-2xl font-black uppercase italic hover:underline decoration-4 underline-offset-4 decoration-[#FACC15]"
                                    >
                                        {t(`categories.${getCategoryKey(String(prompt.category))}`)}
                                    </Link>
                                </div>

                                <button
                                    onClick={copyPrompt}
                                    className="w-full py-4 bg-[#2DD4BF] border-[3px] border-black text-black font-black uppercase text-lg tracking-wide hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-3 group"
                                >
                                    {copied ? (
                                        <>
                                            <Check size={24} strokeWidth={3} /> {t('promptDetail.copied')}!
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={24} strokeWidth={3} className="group-hover:scale-110 transition-transform" /> {t('promptDetail.copyPrompt')}
                                        </>
                                    )}
                                </button>

                                <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-200 flex justify-center">
                                    <button className="text-slate-500 hover:text-black font-bold uppercase text-xs tracking-widest flex items-center gap-2 transition-colors">
                                        <Share2 size={14} /> {t('promptDetail.sharePrompt')}
                                    </button>
                                </div>
                            </div>

                            {/* Tags */}
                            <div className="bg-[#F1F5F9] border-[3px] border-black p-6">
                                <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Tag size={16} /> {t('promptDetail.relatedKeywords')}
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {safeTags.map((tag: string) => (
                                        <Link
                                            key={tag}
                                            to={`/?search=${encodeURIComponent(tag)}`}
                                            className="px-3 py-1 bg-white border-[2px] border-transparent hover:border-black text-xs font-bold uppercase transition-all"
                                        >
                                            #{tag}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Sidebar Ad */}
                            <AdUnit
                                format="rectangle"
                                slotId={ADSENSE_SLOTS.promptDetailSidebar}
                                label={t('common.advertisement')}
                            />
                        </div>
                    </div>

                    {/* 4. Related Content (Bottom) */}
                    {true && ( /* Always render wrapper to maintain layout spacing */
                        <div className="mt-24 pt-12 border-t-[3px] border-black">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-3xl font-black uppercase italic tracking-tighter">
                                    {t('promptDetail.moreFrom')} {t(`categories.${getCategoryKey(String(prompt.category))}`)}
                                </h2>
                                <Link
                                    to={`/?category=${getCategoryKey(String(prompt.category))}`}
                                    className="hidden md:flex items-center gap-2 font-bold uppercase tracking-wide hover:translate-x-1 transition-transform"
                                >
                                    {t('promptDetail.viewAll')} <ChevronRight size={16} strokeWidth={3} />
                                </Link>
                            </div>

                            {relatedPrompts.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {relatedPrompts.map((p: Prompt) => (
                                        <PromptCard key={p.id} prompt={p} />
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest">
                                    {t('promptDetail.noRelated')}
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <Footer />
            </div>

            {/* Full Image Overlay */}
            {showFullImage && prompt.previewImageUrl && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-200"
                    onClick={() => setShowFullImage(false)}
                >
                    <button
                        className="absolute top-6 right-6 p-4 bg-white rounded-full hover:bg-gray-200 transition-colors z-50 group"
                        onClick={() => setShowFullImage(false)}
                    >
                        <X size={24} strokeWidth={3} className="group-hover:rotate-90 transition-transform" />
                    </button>
                    <img
                        src={prompt.previewImageUrl}
                        alt={prompt.title}
                        className="max-w-[95%] max-h-[95vh] object-contain shadow-2xl"
                        onClick={(e: React.MouseEvent<HTMLImageElement>) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
};

export default PromptDetailPage;
