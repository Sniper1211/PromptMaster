import React, { useMemo } from 'react';
import Link from '../components/common/LocalizedLink';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SEOHead from '../components/seo/SEOHead';
import SiteHeader from '../components/layout/SiteHeader';
import Footer from '../components/layout/Footer';
import PromptCard from '../components/PromptCard';
import { usePrompts } from '../hooks/usePrompts';
import { categoryHubs } from '../data/categoryHubs.js';
import { guidesBySlug, isGuidePublished } from '../data/guides.js';
import { hubGuides } from '../data/hubGuides.js';

const CategoryHubPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const { i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');
    const hub = useMemo(() => categoryHubs.find((item: any) => item.slug === slug), [slug]);

    const { prompts, loading } = usePrompts(hub?.category, 'recent', 12);
    const relatedGuides = useMemo(
        () => (hub ? (hubGuides[hub.slug] || []).map((slug: string) => guidesBySlug[slug]).filter((guide: any) => guide && isGuidePublished(guide)) : []),
        [hub]
    );

    if (!hub) {
        return (
            <>
                <SEOHead title={isZh ? '分类不存在' : 'Category Not Found'} noindex />
                <div className="min-h-screen bg-gray-50 text-slate-900 font-sans">
                    <SiteHeader />
                    <main className="max-w-4xl mx-auto px-6 py-16">
                        <h1 className="text-4xl font-black uppercase tracking-tight">{isZh ? '分类不存在' : 'Category Not Found'}</h1>
                        <Link to="/" className="mt-6 inline-flex items-center gap-2 font-bold text-slate-600 hover:text-black">
                            <ArrowLeft size={16} /> {isZh ? '返回首页' : 'Back to home'}
                        </Link>
                    </main>
                    <Footer />
                </div>
            </>
        );
    }

    const title = isZh ? hub.title.zh : hub.title.en;
    const description = isZh ? hub.description.zh : hub.description.en;
    const canonical = `https://pentaprompt.com/categories/${hub.slug}`;

    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: canonical,
        isPartOf: { '@type': 'WebSite', name: 'PentaPrompt', url: 'https://pentaprompt.com' }
    };

    return (
        <>
            <SEOHead title={`${title} | PentaPrompt`} description={description} url={canonical} type="article" structuredData={articleSchema} />
            <div className="min-h-screen bg-gray-50 text-slate-900 font-sans">
                <SiteHeader />
                <main className="max-w-5xl mx-auto px-4 md:px-8 py-12">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-black">
                        <ArrowLeft size={16} /> {isZh ? '返回首页' : 'Back to home'}
                    </Link>

                    <header className="mt-6 bg-white border-[3px] border-black p-6 md:p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{isZh ? hub.kicker.zh : hub.kicker.en}</p>
                        <h1 className="mt-3 text-4xl md:text-5xl font-black uppercase italic tracking-tighter leading-[1.05]">{title}</h1>
                        <p className="mt-5 max-w-3xl text-base md:text-lg font-medium leading-relaxed text-slate-700">{description}</p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link to={`/?category=${hub.category}`} className="inline-flex items-center gap-2 bg-black text-white px-5 py-3 border-[3px] border-black font-black uppercase tracking-widest text-xs">
                                {isZh ? '浏览全部提示词' : 'Browse all prompts'} <ArrowRight size={14} />
                            </Link>
                            <Link to="/guides" className="inline-flex items-center gap-2 bg-white text-black px-5 py-3 border-[3px] border-black font-black uppercase tracking-widest text-xs">
                                {isZh ? '阅读指南' : 'Read guides'}
                            </Link>
                        </div>
                    </header>

                    <article className="mt-10 bg-white border-[3px] border-black p-6 md:p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                        {hub.intro.map((paragraph: any, index: number) => (
                            <p key={index} className="mb-4 text-base leading-relaxed text-slate-800">{isZh ? paragraph.zh : paragraph.en}</p>
                        ))}
                        {hub.sections.map((section: any, index: number) => (
                            <section key={index} className="mt-8">
                                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{isZh ? section.heading.zh : section.heading.en}</h2>
                                {(section.paragraphs || []).map((paragraph: any, pIndex: number) => (
                                    <p key={pIndex} className="mt-3 text-base leading-relaxed text-slate-800">{isZh ? paragraph.zh : paragraph.en}</p>
                                ))}
                                {section.bullets && section.bullets.length ? (
                                    <ul className="mt-4 space-y-2 border-l-[3px] border-black pl-5 text-base leading-relaxed text-slate-800">
                                        {section.bullets.map((bullet: any, bIndex: number) => (
                                            <li key={bIndex}>{isZh ? bullet.zh : bullet.en}</li>
                                        ))}
                                    </ul>
                                ) : null}
                            </section>
                        ))}
                    </article>

                    {relatedGuides.length > 0 && (
                        <section className="mt-12 bg-white border-[3px] border-black p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                            <div className="flex items-end justify-between gap-4">
                                <h2 className="text-2xl md:text-3xl font-black uppercase italic tracking-tight">{isZh ? '相关指南' : 'Related guides'}</h2>
                                <Link to="/guides" className="text-xs font-black uppercase tracking-widest hover:underline">{isZh ? '全部指南' : 'All guides'}</Link>
                            </div>
                            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {relatedGuides.map((guide: any) => (
                                    <article key={guide.slug} className="border-[2px] border-black bg-gray-50 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">{guide.readTime}</p>
                                        <h3 className="mt-2 text-base font-black uppercase tracking-tight leading-snug">
                                            {isZh ? guide.title.zh : guide.title.en}
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-700 font-medium leading-relaxed">
                                            {isZh ? guide.description.zh : guide.description.en}
                                        </p>
                                        <Link to={`/guides/${guide.slug}`} className="mt-3 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest hover:underline">
                                            {isZh ? '阅读指南' : 'Read guide'} <ArrowRight size={13} strokeWidth={3} />
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="mt-12">
                        <div className="flex items-end justify-between gap-4">
                            <h2 className="text-2xl md:text-3xl font-black uppercase italic tracking-tight">{isZh ? '精选提示词' : 'Selected prompts'}</h2>
                            <Link to={`/?category=${hub.category}`} className="text-xs font-black uppercase tracking-widest hover:underline">{isZh ? '查看全部' : 'View all'}</Link>
                        </div>
                        {loading ? (
                            <p className="mt-4 text-slate-500 font-bold">{isZh ? '加载中…' : 'Loading…'}</p>
                        ) : (
                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)}
                            </div>
                        )}
                    </section>

                    <div className="mt-12 flex flex-wrap gap-3">
                        <Link to="/guides" className="inline-flex items-center gap-2 bg-black text-white px-6 py-4 border-[3px] border-black font-black uppercase tracking-widest text-xs">
                            {isZh ? '阅读更多指南' : 'More guides'} <ArrowRight size={14} />
                        </Link>
                        <Link to="/" className="inline-flex items-center gap-2 bg-white text-black px-6 py-4 border-[3px] border-black font-black uppercase tracking-widest text-xs">
                            {isZh ? '返回提示词库' : 'Back to prompt library'}
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
};

export default CategoryHubPage;
