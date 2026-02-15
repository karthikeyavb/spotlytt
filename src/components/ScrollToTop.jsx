import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            if (hash) {
                const element = document.getElementById(hash.substring(1));
                if (element) {
                    element.scrollIntoView({ behavior: "smooth" });
                }
            } else {
                window.scrollTo(0, 0);
            }
        };

        handleScroll();
        const timeoutId = setTimeout(handleScroll, 100); // Retry after mount

        return () => clearTimeout(timeoutId);
    }, [pathname, hash]);

    return null;
}
