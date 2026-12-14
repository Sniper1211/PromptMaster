import React from 'react';
import legalContent from '../data/legalContent.json';
import Link from '../components/common/LocalizedLink';
import { ArrowLeft, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SEOHead from '../components/seo/SEOHead';
import SiteHeader from '../components/layout/SiteHeader';
import Footer from '../components/layout/Footer';
import { CONTACT_EMAIL } from '../lib/site';

const CopyrightPage: React.FC = () => {
    const { i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');

    const sections = isZh ? legalContent.copyright.zh : legalContent.copyright.en;

    return (
        <>
            <SEOHead
                title={isZh ? '版权与 DMCA | PentaPrompt' : 'Copyright & DMCA | PentaPrompt'}
                description={isZh ? 'PentaPrompt 的提示词权利说明、真人/品牌/角色政策、用户提交授权与版权下架流程。' : 'Ownership of prompt text, rules for real people and copyrighted characters, user submissions, and the copyright takedown process.'}
                url="https://pentaprompt.com/copyright"
                type="website"
            />
            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
                <SiteHeader />
                <main className="max-w-4xl mx-auto px-6 py-12">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-black">
                        <ArrowLeft size={16} /> {isZh ? '返回首页' : 'Back to home'}
                    </Link>
                    <h1 className="mt-6 text-4xl md:text-5xl font-black uppercase italic tracking-tighter">
                        {isZh ? '版权与 DMCA' : 'Copyright & DMCA'}
                    </h1>
                    <p className="mt-4 text-slate-600 font-medium">
                        {isZh ? '最后更新：2026 年 11 月' : 'Last updated: November 2026'}
                    </p>
                    <div className="mt-8 space-y-8">
                        {sections.map((section) => (
                            <section key={section.title} className="bg-white border-[3px] border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                <h2 className="text-xl font-black">{section.title}</h2>
                                {section.paragraphs.map((paragraph, index) => (
                                    <p key={index} className="mt-3 text-slate-700 font-medium leading-relaxed">
                                        {paragraph}
                                    </p>
                                ))}
                                {section.title.startsWith('6.') ? (
                                    <a href={`mailto:${CONTACT_EMAIL}`} className="mt-3 inline-flex items-center gap-2 font-black text-[#0f766e]">
                                        <Mail size={16} /> {CONTACT_EMAIL}
                                    </a>
                                ) : null}
                            </section>
                        ))}
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
};

export default CopyrightPage;
