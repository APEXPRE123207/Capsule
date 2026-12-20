

/**
 * @file siteMetaApi.ts
       
 */

import type { SiteAuthorizationPolicy } from './types/SiteAuthorizationPolicy';

export type { SiteAuthorizationPolicy };

const SITE_AUTH_POLICY_KEY = 'Capsule_siteAuthorizationPolicies';

interface SiteAuthorizationPolicyMap {
  [hostname: string]: SiteAuthorizationPolicy;
}

function normalizePolicy(value: unknown): SiteAuthorizationPolicy {
  return value === 'allow' || value === 'deny' ? value : 'ask';
}

function normalizeHostname(rawHostname: string): string {
  return rawHostname.trim().toLowerCase();
}

function loadSiteAuthorizationPolicies(): SiteAuthorizationPolicyMap {
  try {
    const raw = localStorage.getItem(SITE_AUTH_POLICY_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return {};
    }
    const next: SiteAuthorizationPolicyMap = {};
    Object.entries(parsed).forEach(([hostname, value]) => {
      const key = normalizeHostname(hostname);
      if (!key) {
        return;
      }
      next[key] = normalizePolicy(value);
    });
    return next;
  } catch {
    return {};
  }
}

function saveSiteAuthorizationPolicies(policies: SiteAuthorizationPolicyMap): void {
  try {
    localStorage.setItem(SITE_AUTH_POLICY_KEY, JSON.stringify(policies));
  } catch {
    // ignore
  }
}

export function parseHtmlTitle(html: string): string {
  const matched = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!matched || !matched[1]) return '';
  return matched[1]
    .replace(/\s+/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim();
}

function buildOriginFaviconUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin.replace(/\/$/, '')}/favicon.ico`;
  } catch {
    return '';
  }
}

export function getWebsiteFaviconUrls(rawUrl: string): string[] {
  try {
    const parsed = new URL(rawUrl);
    const originFavicon = buildOriginFaviconUrl(rawUrl);
    const googleFavicon = `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(parsed.origin)}`;
    const duckduckgoFavicon = `https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`;
    return Array.from(new Set([originFavicon, duckduckgoFavicon, googleFavicon].filter(Boolean)));
  } catch {
    return [];
  }
}

export function getWebsiteFaviconUrl(rawUrl: string): string {
  return getWebsiteFaviconUrls(rawUrl)[0] ?? '';
}

export async function getWebsitePreferredFaviconUrl(rawUrl: string, timeoutMs = 3000): Promise<string> {
  const originFavicon = buildOriginFaviconUrl(rawUrl);
  if (originFavicon) {
    try {
      const headResp = await window.api.netFetch(originFavicon, {
        method: 'HEAD',
        timeoutMs,
        headers: {
          Accept: 'image/*,*/*;q=0.8',
        },
      });
      if (headResp.ok) {
        return originFavicon;
      }
    } catch {
      // ignore and fallback to GET or existing strategy
    }

    try {
      const getResp = await window.api.netFetch(originFavicon, {
        method: 'GET',
        timeoutMs,
        headers: {
          Accept: 'image/*,*/*;q=0.8',
          Range: 'bytes=0-0',
        },
      });
      if (getResp.ok) {
        return originFavicon;
      }
    } catch {
      // ignore and fallback to existing strategy
    }
  }

  return getWebsiteFaviconUrl(rawUrl);
}

export function getWebsiteHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return '';
  }
}

export function getWebsiteAuthorizationPolicy(rawUrl: string): SiteAuthorizationPolicy {
  const hostname = normalizeHostname(getWebsiteHostname(rawUrl));
  if (!hostname) {
    return 'ask';
  }
  const policies = loadSiteAuthorizationPolicies();
  return normalizePolicy(policies[hostname]);
}

export function setWebsiteAuthorizationPolicy(rawUrl: string, policy: SiteAuthorizationPolicy): void {
  const hostname = normalizeHostname(getWebsiteHostname(rawUrl));
  if (!hostname) {
    return;
  }
  const normalizedPolicy = normalizePolicy(policy);
  const policies = loadSiteAuthorizationPolicies();
  if (normalizedPolicy === 'ask') {
    delete policies[hostname];
  } else {
    policies[hostname] = normalizedPolicy;
  }
  saveSiteAuthorizationPolicies(policies);
}

export async function fetchWebsiteTitle(url: string, timeoutMs = 8000): Promise<string> {
  try {
    const resp = await window.api.netFetch(url, {
      method: 'GET',
      timeoutMs,
      headers: {
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!resp.ok || !resp.body) return '';
    return parseHtmlTitle(resp.body);
  } catch {
    return '';
  }
}
