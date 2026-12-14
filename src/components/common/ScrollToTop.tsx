import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reset scroll on route changes (SPA navigation otherwise keeps the previous page's scroll offset).
 * Hash links scroll to their target after render; everything else starts at the top.
 */
const ScrollToTop: React.FC = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const frame = requestAnimationFrame(() => {
                const target = document.getElementById(decodeURIComponent(hash.slice(1)));
                if (target) target.scrollIntoView();
                else window.scrollTo(0, 0);
            });
            return () => cancelAnimationFrame(frame);
        }
        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
