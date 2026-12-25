import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface RouterContextType {
  path: string;
  navigate: (to: string) => void;
  searchParams: URLSearchParams;
}

const RouterContext = createContext<RouterContextType>({
  path: '/',
  navigate: () => {},
  searchParams: new URLSearchParams(),
});

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  const [searchParams, setSearchParams] = useState<URLSearchParams>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams();
  });

  useEffect(() => {
    const handlePopState = () => {
      setPath(window.location.pathname || '/');
      setSearchParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to: string) => {
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(to, window.location.origin);
        if (url.origin !== window.location.origin) {
          return;
        }
        const normalized = `${url.pathname}${url.search}${url.hash}`;
        window.history.pushState({}, '', normalized);
        setPath(url.pathname || '/');
        setSearchParams(url.searchParams);
        if (!url.hash) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch {
        // Ignore malformed navigation targets
      }
    }
  };

  return (
    <RouterContext.Provider value={{ path, navigate, searchParams }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

export function Link({
  href,
  children,
  className = '',
  id,
  title,
  onClick,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  id?: string;
  title?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  [key: string]: any;
}) {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    // Only intercept plain left-clicks on root-relative same-origin internal links
    const isInternalPath = href.startsWith('/') && !href.startsWith('//');
    if (
      isInternalPath &&
      !rest.target &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <a
      href={href}
      id={id}
      title={title}
      className={className}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
