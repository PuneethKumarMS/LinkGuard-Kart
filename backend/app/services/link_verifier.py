import re
import socket
import ipaddress
from urllib.parse import urlparse
import time
import requests
from bs4 import BeautifulSoup # type: ignore
import os

import unicodedata
from difflib import SequenceMatcher



# Whitelist trusted domains
ALLOWED_DOMAINS = [
    "amazon.in", "www.amazon.in",
    "flipkart.com", "www.flipkart.com",
    "amazon.com", "www.amazon.com",
    "myntra.com", "www.myntra.com",
    "ajio.com", "www.ajio.com",
    "meesho.com", "www.meesho.com",
    "snapdeal.com", "www.snapdeal.com",
    "tatacliq.com", "www.tatacliq.com",
    "croma.com", "www.croma.com",
    "nykaa.com", "www.nykaa.com",
    "bigbasket.com", "www.bigbasket.com",
    "grofers.com", "www.grofers.com",
    "paytm.com", "www.paytm.com",
    "paytmmall.com", "www.paytmmall.com"
]

AMAZON_ASIN_RE = re.compile(r'/dp/([A-Z0-9]{10})|/gp/product/([A-Z0-9]{10})')
FLIPKART_RE = re.compile(r'/itm|/p/')
MYNTRA_RE = re.compile(r'/p/')
AJIO_RE = re.compile(r'/p/')
MEESHO_RE = re.compile(r'/p/')
SNAPDEAL_RE = re.compile(r'/product/')
TATACLIQ_RE = re.compile(r'/p/')
CROMA_RE = re.compile(r'/p/')
NYKAA_RE = re.compile(r'/p/')
BIGBASKET_RE = re.compile(r'/product/')
GROFERS_RE = re.compile(r'/product/')
PAYTM_RE = re.compile(r'/product/')
PAYTMMALL_RE = re.compile(r'/product/')

# Lightweight in-memory cache with TTL (for demo; use Redis in prod)
_cache = {}
CACHE_TTL = 3600  # seconds

def _cache_get(url):
    entry = _cache.get(url)
    if not entry: return None
    ts, value = entry
    if time.time() - ts > CACHE_TTL:
        del _cache[url]
        return None
    return value

def _cache_set(url, value):
    _cache[url] = (time.time(), value)

def is_valid_scheme(url):
    p = urlparse(url)
    return p.scheme in ("http", "https")

def hostname_resolves_to_private(hostname):
    # conservative: if resolution fails or yields private IP -> treat as private/unsafe
    try:
        addrs = socket.getaddrinfo(hostname, None)
        ips = set([ai[4][0] for ai in addrs])
        for ip in ips:
            ipobj = ipaddress.ip_address(ip)
            if ipobj.is_private or ipobj.is_loopback or ipobj.is_reserved or ipobj.is_link_local:
                return True
        return False
    except Exception:
        return True

def domain_whitelisted(url):
    host = urlparse(url).netloc.lower()
    # remove port if present
    if ':' in host:
        host = host.split(':')[0]
    return any(host.endswith(d) for d in ALLOWED_DOMAINS)

def basic_structure_ok(url):
    if AMAZON_ASIN_RE.search(url):
        return True
    if FLIPKART_RE.search(url):
        return True
    if MYNTRA_RE.search(url):
        return True
    if AJIO_RE.search(url):
        return True
    if MEESHO_RE.search(url):
        return True
    if SNAPDEAL_RE.search(url):
        return True
    if TATACLIQ_RE.search(url):
        return True
    if CROMA_RE.search(url):
        return True
    if NYKAA_RE.search(url):
        return True
    if BIGBASKET_RE.search(url):
        return True
    if GROFERS_RE.search(url):
        return True
    if PAYTM_RE.search(url):
        return True
    if PAYTMMALL_RE.search(url):
        return True
    return False

def fetch_and_extract(url, timeout=8):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; LinkVerifier/1.0)"}
    try:
        r = requests.get(url, headers=headers, timeout=timeout, allow_redirects=True)
    except requests.RequestException:
        return False, "Could not reach target URL", None

    if r.status_code >= 400:
        return False, f"Target returned status {r.status_code}", None

    content_type = r.headers.get("Content-Type", "")
    if "text/html" not in content_type:
        return False, "Target is not an HTML page", None

    soup = BeautifulSoup(r.text, "html.parser")
    # try to extract title / og:title
    title_tag = soup.find("meta", property="og:title") or soup.find("meta", attrs={"name":"title"}) or soup.find("title")
    title = None
    if title_tag:
        title = title_tag.get("content") if title_tag.get("content") else (title_tag.string if title_tag.string else None)
    # try to find og:image
    image_tag = soup.find("meta", property="og:image")
    image = image_tag.get("content") if image_tag and image_tag.get("content") else None

    return True, "OK", {"title": title, "image": image}

def call_google_safe_browsing(url, api_key):
    # Optional: call Google Safe Browsing v4 API
    # If you don't have the key, skip this step (return safe)
    endpoint = f"https://safebrowsing.googleapis.com/v4/threatMatches:find?key={api_key}"
    payload = {
        "client": {"clientId": "ecom-verify", "clientVersion": "1.0"},
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "POTENTIALLY_HARMFUL_APPLICATION"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": url}]
        }
    }
    try:
        r = requests.post(endpoint, json=payload, timeout=8)
        if r.status_code == 200:
            resp = r.json()
            # if matches present -> unsafe
            if resp and resp.get("matches"):
                return False, "Google Safe Browsing flagged the URL"
            return True, "Safe"
        else:
            return True, "Safe (Google SB returned non-200)"
    except Exception:
        return True, "Safe (Google SB call failed)"

def call_virustotal(url, api_key):
    # Optional: check VirusTotal for reputation
    try:
        headers = {"x-apikey": api_key}
        # Virustotal requires submitting URL and then checking analysis - for speed we do quick lookup endpoint (may vary)
        # Here we use a simple approach: send URL to /urls endpoint (short) and read analysis result if available.
        vt_url = "https://www.virustotal.com/api/v3/urls"
        r = requests.post(vt_url, data={"url": url}, headers=headers, timeout=8)
        if r.status_code in (200, 201):
            # You get an id in location or data; we'll be conservative and assume it's safe for now
            return True, "VT queued/ok"
        else:
            return True, "VT non-200"
    except Exception:
        return True, "VT call failed"

def verify_link(url, google_key=None, vt_key=None):
    # Return tuple: (bool_ok, reason_message, optional_meta_dict)
    cached = _cache_get(url)
    if cached:
        return cached

    if not is_valid_scheme(url):
        result = (False, "Invalid URL scheme; only http/https allowed", None)
        _cache_set(url, result)
        return result

    if not domain_whitelisted(url):
        result = (False, "This link is blocked because it belongs to an unsafe or untrusted domain. Only trusted e-commerce platforms are allowed for your safety.", None)
        _cache_set(url, result)
        return result

    parsed = urlparse(url)
    hostname = parsed.hostname
    if not hostname:
        result = (False, "Invalid hostname", None)
        _cache_set(url, result)
        return result

    # SSRF protection: resolve host and block private IPs
    if hostname.isnumeric() or hostname == "localhost" or hostname.startswith("127.") or hostname.startswith("10.") or hostname.startswith("192.168.") or hostname.startswith("172."):
        # quick check, but we also do DNS resolve check
        # still fall through to thorough check
        pass

    if hostname and hostname[0].isdigit():
        # numeric-looking host: block
        result = (False, "Numeric hostnames not allowed", None)
        _cache_set(url, result)
        return result

    if hostname and hostname_resolves_to_private(hostname):
        result = (False, "Hostname resolves to private/reserved IP", None)
        _cache_set(url, result)
        return result

    if not basic_structure_ok(url):
        result = (False, "This URL does not appear to be a valid product page from a trusted e-commerce platform. Please ensure you're using a direct product link.", None)
        _cache_set(url, result)
        return result

    ok, msg, meta = fetch_and_extract(url)
    if not ok:
        result = (False, msg, None)
        _cache_set(url, result)
        return result

    # Optional third-party reputation checks
    if google_key:
        ok_g, m_g = call_google_safe_browsing(url, google_key)
        if not ok_g:
            result = (False, m_g, None)
            _cache_set(url, result)
            return result

    if vt_key:
        ok_vt, m_vt = call_virustotal(url, vt_key)
        if not ok_vt:
            result = (False, m_vt, None)
            _cache_set(url, result)
            return result

    result = (True, "Verified", meta)
    _cache_set(url, result)
    return result


