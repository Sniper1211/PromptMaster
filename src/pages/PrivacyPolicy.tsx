import React from 'react';
import legalContent from '../data/legalContent.json';
import Link from '../components/common/LocalizedLink';
import { ArrowLeft, Mail } from 'lucide-react';

import { useTranslation } from 'react-i18next';
import SEOHead from '../components/seo/SEOHead';
import SiteHeader from '../components/layout/SiteHeader';
import Footer from '../components/layout/Footer';
import { CONTACT_EMAIL, SITE_NAME } from '../lib/site';

const PrivacyPolicy: React.FC = () => {
    const { t, i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');

    const sections = isZh ? legalContent.privacy.zh : legalContent.privacy.en;

    return (
        <>
            <SEOHead
                title={t('seo.privacyPolicy.title')}
                description={t('seo.privacyPolicy.description')}
                url="https://pentaprompt.com/privacy"
                type="website"
            />
            <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
                <SiteHeader />

                <div className="max-w-4xl mx-auto p-6 md:p-12">
                    <div className="bg-white border-[3px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 md:p-12">
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">
                            {isZh ? '隐私与数据说明' : 'Privacy and Data Notice'}
                        </p>
                        <h1 className="mt-4 text-4xl md:text-5xl font-black uppercase italic mb-6 tracking-tighter">
                            {isZh ? '隐私政策' : 'Privacy Policy'}
                        </h1>
                        <p className="text-base md:text-lg text-slate-700 leading-relaxed font-medium">
                            {isZh
                                ? '本页面说明 PentaPrompt 在公开站点运营中如何处理访问数据、联系信息、Cookie 与广告相关信息。'
                                : 'This page explains how PentaPrompt handles site access data, email communications, cookies, and advertising-related information on our public website.'}
                        </p>

                        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-slate-500">
                            {isZh ? '最后更新：2026-07-14' : 'Last updated: 2026-07-14'}
                        </p>

                        <div className="mt-10 space-y-8">
                            {sections.map(section => (
                                <section key={section.title} className="border-t-[3px] border-black pt-6 first:border-t-0 first:pt-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">{section.title}</h2>
                                    <div className="mt-4 space-y-4 text-slate-700 font-medium leading-relaxed">
                                        {section.paragraphs.map((paragraph, index) => (
                                            <p key={index}>{paragraph}</p>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>

                        <div className="mt-10 bg-black text-white border-[3px] border-black p-6">
                            <p className="text-xs font-black uppercase tracking-[0.3em] text-white/60">
                                {isZh ? '公开联系邮箱' : 'Public Contact Email'}
                            </p>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="mt-3 inline-flex items-center gap-2 text-sm md:text-base font-black underline break-all"
                            >
                                <Mail size={16} strokeWidth={2.5} />
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        </>
    );
};

export default PrivacyPolicy;
