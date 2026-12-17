/**
 * Guide links shown on category hub pages (and prerendered for crawlers).
 * Slugs must exist in src/data/guides.js; unknown slugs are ignored at render time.
 */
export const hubGuides = {
  photography: ['image-prompt-anatomy', 'reference-image-prompting', 'portrait-lighting-prompt-cheatsheet', 'product-background-prompts', 'product-retouching-prompts'],
  video: ['video-prompt-timeline', 'cinematic-storyboard-grid-prompts', 'video-continuity-mistakes', 'first-last-frame-continuity'],
  coding: ['coding-prompts-spec-first', 'react-component-prompt-spec', 'python-data-cleaning-prompt-playbook', 'smart-contract-audit-prompt-workflow'],
  writing: ['how-to-write-better-ai-prompts', 'on-page-seo-prompts', 'bilingual-technical-copy-editing-prompts', 'scientific-paper-summary-prompts'],
  commercial: ['product-retouching-prompts', 'ecommerce-product-photography-prompt-playbook', 'commercial-product-prompts', 'ad-copy-compliance-prompts'],
  art: ['chalkboard-whiteboard-explainer-art-prompts', 'anime-illustration-prompt-workflow', 'art-direction-prompts', 'negative-prompts-explained'],
  business: ['ai-dashboard-review-prompts', 'saas-landing-page-copy-prompts', 'seo-content-brief-prompts', 'prompt-engineering-workflow'],
  fun: ['how-to-write-better-ai-prompts', 'prompt-iteration-debugging', 'evaluating-ai-output', 'character-consistency-prompts']
};
