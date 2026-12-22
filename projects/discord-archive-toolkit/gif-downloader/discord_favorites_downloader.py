#!/usr/bin/env python3
"""
Discord Favorite GIF Downloader (improved remake)
=================================================

A dependency-free (stdlib only) remake of womblee/discord-favorite-gif-downloader.

It reads the "favorites" data you copy out of Discord's network tab (the `{;}2`
request -> `{"settings": "<base64 protobuf>"}`), extracts every URL, resolves
Discord proxy / Tenor / Giphy / Imgur links to direct media files, and downloads
them into organized folders with a manifest of what was saved.

Usage:
    python discord_favorites_downloader.py                 # auto-find data.json in cwd
    python discord_favorites_downloader.py -i data.json -o downloads
    python discord_favorites_downloader.py --dry-run       # show URLs without downloading

Supported inputs:
    * JSON  {"settings": "<base64>"}                      (current Discord format)
    * raw base64 text file (data.txt)                     (same data, no JSON wrapper)
    * JSON  {"<id>": {"src": "https://..."}}              (old discord-favorite-gifs.json)
    * JSON  {"urls": ["https://...", ...]} or a JSON list of URL strings
    * plain text file with one URL per line

Exit codes: 0 = ran (even if some downloads failed), 1 = bad/missing input.
"""

from __future__ import annotations

import argparse
import base64
import binascii
import hashlib
import html
import json
import os
import random
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Sequence, Tuple
from urllib import error, parse, request

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0 Safari/537.36"
)
INPUT_CANDIDATES = (
    "data.json",
    "data.txt",
    "input.json",
    "input.txt",
    "discord-favorite-gifs.json",
)

URL_RE = re.compile(r"https?://[^\s\"'<>\]\)\x00-\x1f]+")
TENOR_MEDIA_RE = re.compile(
    r"https://media\d*\.tenor\.com/[^\s\"'<>\\]+?\.(?:mp4|gif|webm|webp)", re.IGNORECASE
)
GIPHY_MEDIA_RE = re.compile(
    r"https://(?:media\d*|i)\.giphy\.com/[^\s\"'<>\\]+?\.(?:mp4|gif|webm|webp)", re.IGNORECASE
)
BAD_PROXY_PREFIX_RE = re.compile(r"^https?://[^/]+/(https?://)", re.IGNORECASE)
BAD_PROXY_PREFIX_NOSCHEME_RE = re.compile(r"^https?://[^/]+/https?/", re.IGNORECASE)

CONTENT_TYPE_EXT = {
    "image/gif": ".gif",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
}

EXT_FOLDER = {
    ".gif": "gif",
    ".png": "img",
    ".jpg": "img",
    ".jpeg": "img",
    ".webp": "img",
    ".mp4": "mp4",
    ".webm": "mp4",
    ".mov": "mp4",
}


# --------------------------------------------------------------------------- #
# URL extraction
# --------------------------------------------------------------------------- #

def clean_url(raw: str) -> Optional[str]:
    """Normalize a URL pulled out of raw protobuf/text. Returns None if unusable."""
    if not raw:
        return None
    url = raw.strip()
    url = url.replace("\\/", "/")
    url = html.unescape(url)
    url = url.rstrip(".,;:!?\"')]}")
    if not url:
        return None
    if url.startswith("//"):
        url = "https:" + url
    # Fix malformed Discord proxy links such as
    # https://images-ext-1.discordapp.net/https://media.tenor.com/...
    url = BAD_PROXY_PREFIX_RE.sub(r"\1", url)
    url = BAD_PROXY_PREFIX_NOSCHEME_RE.sub("https://", url)
    if not url.lower().startswith(("http://", "https://")):
        return None
    if len(url) < 12:
        return None
    if url.lower().startswith("data:"):
        return None
    try:
        parsed = parse.urlparse(url)
    except ValueError:
        return None
    if not parsed.scheme or not parsed.netloc:
        return None
    if "." not in parsed.netloc and parsed.netloc != "localhost":
        return None
    return url


def extract_urls_from_bytes(data: bytes) -> List[str]:
    """Regex-extract URLs from protobuf bytes (latin-1 view), deduped, order kept."""
    text = data.decode("latin-1", errors="ignore")
    seen = set()
    out: List[str] = []
    for match in URL_RE.findall(text):
        url = clean_url(match)
        if url and url not in seen:
            seen.add(url)
            out.append(url)
    return out


def _b64decode_flexible(text: str) -> Optional[bytes]:
    """Decode standard or URL-safe base64, tolerating whitespace/missing padding."""
    compact = re.sub(r"\s+", "", text)
    if not compact:
        return None
    compact += "=" * (-len(compact) % 4)
    for decoder in (base64.b64decode, base64.urlsafe_b64decode):
        try:
            return decoder(compact.encode("ascii"))
        except (binascii.Error, ValueError, UnicodeEncodeError):
            continue
    return None


def _urls_from_old_format(obj) -> List[str]:
    """Handle old discord-favorite-gifs.json: {"id": {"src": "https://..."}}."""
    out: List[str] = []
    if isinstance(obj, dict):
        for value in obj.values():
            if isinstance(value, str):
                out.append(value)
            elif isinstance(value, dict):
                for key in ("src", "url", "image", "media"):
                    if isinstance(value.get(key), str):
                        out.append(value[key])
                        break
    return out


def load_input(path: Path) -> Tuple[List[str], Optional[bytes], str]:
    """
    Read an input file/directory.
    Returns (direct_urls, protobuf_bytes_or_None, description).
    """
    if path.is_dir():
        for name in INPUT_CANDIDATES:
            candidate = path / name
            if candidate.is_file():
                path = candidate
                break
        else:
            raise FileNotFoundError(
                f"No input file found in {path}. Expected one of: {', '.join(INPUT_CANDIDATES)}"
            )

    if not path.is_file():
        raise FileNotFoundError(f"Input file not found: {path}")

    text = path.read_text(encoding="utf-8", errors="ignore").strip()
    if not text:
        raise ValueError(f"Input file is empty: {path}")

    # JSON shapes
    if path.suffix.lower() == ".json" or text[:1] in "{[":
        try:
            obj = json.loads(text)
        except json.JSONDecodeError:
            obj = None

        if obj is not None:
            if isinstance(obj, dict):
                settings = obj.get("settings")
                if isinstance(settings, str) and settings.strip():
                    raw = _b64decode_flexible(settings)
                    if raw is not None and extract_urls_from_bytes(raw):
                        return [], raw, f"JSON settings (base64 protobuf, {len(raw):,} bytes)"
                urls = obj.get("urls")
                if isinstance(urls, list):
                    return [u for u in (clean_url(str(x)) for x in urls if isinstance(x, str)) if u], None, "JSON urls list"
                old = _urls_from_old_format(obj)
                if old:
                    cleaned = [u for u in (clean_url(x) for x in old) if u]
                    if cleaned:
                        return cleaned, None, "JSON favorites map"
            elif isinstance(obj, list):
                cleaned = [u for u in (clean_url(str(x)) for x in obj if isinstance(x, str)) if u]
                if cleaned:
                    return cleaned, None, "JSON url list"

    # Plain URL list
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    url_lines = [u for u in (clean_url(ln) for ln in lines) if u]
    if url_lines and len(url_lines) >= max(1, len(lines) // 2):
        return url_lines, None, "plain URL list"

    # Raw base64 (data.txt)
    raw = _b64decode_flexible(text)
    if raw is None:
        raw = text.encode("utf-8")
    if extract_urls_from_bytes(raw):
        return [], raw, f"raw base64/text ({len(raw):,} bytes)"

    raise ValueError(
        "Could not find any URLs in the input. Make sure you copied the full "
        "'settings' value from the favorites request (Network tab -> {;}2)."
    )


# --------------------------------------------------------------------------- #
# URL resolution
# --------------------------------------------------------------------------- #

def candidates_for(url: str) -> List[str]:
    """
    Candidate direct-download URLs for a given source URL, best guess first.
    The original URL is always included as a last resort.
    """
    parsed = parse.urlparse(url)
    host = parsed.netloc.lower()
    out: List[str] = []

    def add(candidate: str) -> None:
        if candidate and candidate not in out:
            out.append(candidate)

    # Discord proxy: https://images-ext-1.discordapp.net/external/<encoded>/...
    if "images-ext-" in host or "images-ext-" in parsed.path:
        path = parsed.path
        if "/external/" in path:
            encoded = path.split("/external/", 1)[1]
            decoded = encoded
            for _ in range(3):
                new = parse.unquote(decoded)
                if new == decoded:
                    break
                decoded = new
            decoded = decoded.split("#", 1)[0]
            if decoded.lower().startswith(("http://", "https://")):
                add(decoded)
            elif decoded.startswith("//"):
                add("https:" + decoded)
            elif "." in decoded.split("/", 1)[0]:
                add("https://" + decoded.lstrip("/"))
        for key in ("url", "src", "image", "media"):
            for value in parse.parse_qs(parsed.query).get(key, []):
                add(value)

    # Tenor page: https://tenor.com/view/<slug>-<id>
    if "tenor.com" in host and "/view/" in parsed.path:
        slug = parsed.path.split("/view/", 1)[1].strip("/")
        gif_id = slug.split("-")[-1]
        if gif_id:
            add(f"https://media.tenor.com/{gif_id}.mp4")
            add(f"https://media.tenor.com/{gif_id}.gif")
            add(f"https://c.tenor.com/{gif_id}.gif")

    # Giphy page: https://giphy.com/gifs/<slug>-<id>
    if "giphy.com" in host and host not in ("media.giphy.com", "i.giphy.com"):
        parts = [p for p in parsed.path.split("/") if p]
        gif_id = None
        if len(parts) >= 2 and parts[0] in ("gifs", "stickers", "embed"):
            gif_id = parts[-1].split("-")[-1]
        if gif_id:
            add(f"https://media.giphy.com/media/{gif_id}/giphy.gif")
            add(f"https://media.giphy.com/media/{gif_id}/giphy.mp4")
            add(f"https://i.giphy.com/{gif_id}.gif")

    # Imgur page: https://imgur.com/<id> or /a/<id>
    if host in ("imgur.com", "www.imgur.com", "m.imgur.com"):
        parts = [p for p in parsed.path.split("/") if p]
        imgur_id = None
        if len(parts) >= 2 and parts[0] in ("a", "gallery"):
            imgur_id = parts[1]
        elif parts:
            imgur_id = parts[-1].split(".")[0]
        if imgur_id:
            for ext in (".gif", ".mp4", ".jpg", ".png", ".webp"):
                add(f"https://i.imgur.com/{imgur_id}{ext}")

    add(url)
    return out


# --------------------------------------------------------------------------- #
# HTTP
# --------------------------------------------------------------------------- #

class RateLimiter:
    """Simple per-domain minimum-interval limiter (thread-safe)."""

    def __init__(self, min_interval: float = 0.15) -> None:
        self.min_interval = max(0.0, min_interval)
        self._lock = threading.Lock()
        self._next_time: Dict[str, float] = {}

    def wait(self, domain: str) -> None:
        if self.min_interval <= 0:
            return
        while True:
            with self._lock:
                now = time.monotonic()
                due = self._next_time.get(domain, 0.0)
                if now >= due:
                    self._next_time[domain] = now + self.min_interval
                    return
                sleep_for = due - now
            time.sleep(sleep_for + random.uniform(0, 0.02))


@dataclass
class FetchResult:
    data: bytes
    content_type: str
    final_url: str


class FetchError(Exception):
    pass


def _domain(url: str) -> str:
    try:
        return parse.urlparse(url).netloc.lower() or "unknown"
    except ValueError:
        return "unknown"


def http_get(
    url: str,
    limiter: RateLimiter,
    timeout: float,
    retries: int,
    max_bytes: int,
) -> FetchResult:
    """GET a URL with retries/backoff. Raises FetchError on failure."""
    limiter.wait(_domain(url))
    last_error = "unknown error"
    for attempt in range(retries + 1):
        req = request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "image/avif,image/webp,image/gif,image/*,video/*,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.9",
            },
        )
        try:
            with request.urlopen(req, timeout=timeout) as resp:
                content_type = resp.headers.get("Content-Type", "") or ""
                length = resp.headers.get("Content-Length")
                if length and length.isdigit() and int(length) > max_bytes:
                    raise FetchError(f"file too large ({int(length):,} bytes)")
                data = resp.read(max_bytes + 1)
                if len(data) > max_bytes:
                    raise FetchError(f"file too large (>{max_bytes:,} bytes)")
                return FetchResult(data=data, content_type=content_type, final_url=resp.geturl())
        except error.HTTPError as exc:
            code = exc.code
            last_error = f"HTTP {code}"
            if code in (400, 401, 403, 404, 410):
                break  # not worth retrying
            if code == 429 or 500 <= code < 600:
                retry_after = exc.headers.get("Retry-After") if exc.headers else None
                wait = None
                if retry_after:
                    try:
                        wait = min(float(retry_after), 30.0)
                    except ValueError:
                        wait = None
                if wait is None:
                    wait = min(0.5 * (2 ** attempt) + random.uniform(0, 0.3), 15.0)
                time.sleep(wait)
                continue
            break
        except (error.URLError, TimeoutError, OSError) as exc:
            last_error = f"network error: {getattr(exc, 'reason', exc)}"
            if attempt < retries:
                time.sleep(min(0.4 * (2 ** attempt) + random.uniform(0, 0.2), 8.0))
                continue
            break
    raise FetchError(last_error)


def page_media_candidates(url: str, limiter: RateLimiter, timeout: float, retries: int) -> List[str]:
    """Fetch a Tenor/Giphy page and pull direct media URLs out of its HTML."""
    host = _domain(url)
    if "tenor.com" not in host and "giphy.com" not in host:
        return []
    try:
        page = http_get(url, limiter, timeout, retries, max_bytes=4 * 1024 * 1024)
    except FetchError:
        return []
    text = page.data.decode("utf-8", errors="ignore")
    regex = TENOR_MEDIA_RE if "tenor.com" in host else GIPHY_MEDIA_RE
    found: List[str] = []
    for match in regex.findall(text):
        match = html.unescape(match).replace("\\/", "/")
        if match not in found:
            found.append(match)
    # Prefer mp4 > gif > webm > webp for size/quality, but keep gif ahead of webm
    order = {".mp4": 0, ".gif": 1, ".webm": 2, ".webp": 3}
    found.sort(key=lambda u: order.get(Path(parse.urlparse(u).path).suffix.lower(), 9))
    return found


# --------------------------------------------------------------------------- #
# File naming
# --------------------------------------------------------------------------- #

def sniff_extension(data: bytes, content_type: str, url: str) -> str:
    """Determine extension from magic bytes first, then content type, then URL."""
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return ".gif"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:3] == b"\xff\xd8\xff":
        return ".jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    if data[4:8] == b"ftyp":
        return ".mp4"
    if data[:4] == b"\x1a\x45\xdf\xa3":
        return ".webm"
    ct = content_type.split(";", 1)[0].strip().lower()
    if ct in CONTENT_TYPE_EXT:
        return CONTENT_TYPE_EXT[ct]
    suffix = Path(parse.urlparse(url).path).suffix.lower()
    if suffix in (".gif", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm", ".mov"):
        return suffix
    return ".bin"


def build_relative_path(source_url: str, final_url: str, ext: str, index: int) -> Path:
    path = parse.urlparse(final_url).path or parse.urlparse(source_url).path
    stem = Path(parse.unquote(path)).stem
    stem = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._-")
    if not stem:
        stem = "media"
    stem = stem[:60]
    digest = hashlib.sha1(source_url.encode("utf-8")).hexdigest()[:8]
    folder = EXT_FOLDER.get(ext.lower(), "other")
    return Path(folder) / f"{stem}_{digest}{ext}"


# --------------------------------------------------------------------------- #
# Downloader
# --------------------------------------------------------------------------- #

@dataclass
class DownloadOutcome:
    source_url: str
    ok: bool = False
    skipped: bool = False
    relative_file: Optional[str] = None
    bytes: int = 0
    sha256: Optional[str] = None
    content_type: Optional[str] = None
    final_url: Optional[str] = None
    error: Optional[str] = None


@dataclass
class Stats:
    total: int = 0
    ok: int = 0
    skipped: int = 0
    failed: int = 0
    started: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat(timespec="seconds"))
    finished: Optional[str] = None
    duration_seconds: float = 0.0


def download_one(
    source_url: str,
    index: int,
    out_dir: Path,
    limiter: RateLimiter,
    timeout: float,
    retries: int,
    max_bytes: int,
    dry_run: bool,
) -> DownloadOutcome:
    outcome = DownloadOutcome(source_url=source_url)
    tried: List[str] = []
    errors: List[str] = []

    def try_candidates(candidates: Sequence[str]) -> bool:
        for candidate in candidates:
            if candidate in tried:
                continue
            tried.append(candidate)
            if dry_run:
                print(f"[dry-run] {source_url}\n          -> {candidate}")
                outcome.ok = True
                return True
            try:
                fetched = http_get(candidate, limiter, timeout, retries, max_bytes)
            except FetchError as exc:
                errors.append(f"{candidate}: {exc}")
                continue
            ct = fetched.content_type.split(";", 1)[0].strip().lower()
            if ct == "text/html":
                errors.append(f"{candidate}: returned HTML page, not media")
                continue
            if not fetched.data:
                errors.append(f"{candidate}: empty response")
                continue
            ext = sniff_extension(fetched.data, fetched.content_type, fetched.final_url)
            rel = build_relative_path(source_url, fetched.final_url, ext, index)
            dest = out_dir / rel
            if dest.exists():
                outcome.skipped = True
                outcome.ok = True
                outcome.relative_file = rel.as_posix()
                outcome.bytes = dest.stat().st_size
                outcome.final_url = fetched.final_url
                outcome.content_type = fetched.content_type
                return True
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = dest.with_suffix(dest.suffix + ".part")
            tmp.write_bytes(fetched.data)
            os.replace(tmp, dest)
            outcome.ok = True
            outcome.relative_file = rel.as_posix()
            outcome.bytes = len(fetched.data)
            outcome.sha256 = hashlib.sha256(fetched.data).hexdigest()
            outcome.content_type = fetched.content_type
            outcome.final_url = fetched.final_url
            return True
        return False

    if try_candidates(candidates_for(source_url)):
        return outcome

    # Fallback: scrape Tenor/Giphy page for direct media URLs
    if not dry_run:
        extra = page_media_candidates(source_url, limiter, timeout, retries)
        if extra and try_candidates(extra):
            return outcome

    outcome.error = "; ".join(errors[-3:]) if errors else "no candidate URL worked"
    return outcome


def human_size(num: int) -> str:
    if num >= 1024 * 1024:
        return f"{num / (1024 * 1024):.1f} MB"
    if num >= 1024:
        return f"{num / 1024:.1f} KB"
    return f"{num} B"


def run(args: argparse.Namespace) -> int:
    input_path = Path(args.input).expanduser() if args.input else Path.cwd()
    try:
        direct_urls, proto_bytes, source_desc = load_input(input_path)
    except (FileNotFoundError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    urls: List[str] = list(direct_urls)
    if proto_bytes is not None:
        urls = extract_urls_from_bytes(proto_bytes)

    # De-duplicate, keep order
    seen = set()
    unique_urls: List[str] = []
    for url in urls:
        if url not in seen:
            seen.add(url)
            unique_urls.append(url)

    print(f"Input:  {input_path}  ({source_desc})")
    print(f"Found:  {len(unique_urls)} unique URL(s)")

    if not unique_urls:
        print("error: no URLs found in the input.", file=sys.stderr)
        return 1

    if args.limit and args.limit > 0:
        unique_urls = unique_urls[: args.limit]
        print(f"Limit:  downloading first {len(unique_urls)} URL(s)")

    out_dir = Path(args.output).expanduser()
    if not args.dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)

    limiter = RateLimiter(args.delay)
    stats = Stats(total=len(unique_urls))
    outcomes: List[DownloadOutcome] = []
    start = time.monotonic()
    done = 0

    def report(outcome: DownloadOutcome) -> None:
        nonlocal done
        done += 1
        prefix = f"[{done}/{len(unique_urls)}]"
        if outcome.skipped:
            print(f"{prefix} skip  {outcome.relative_file} (already exists)")
        elif outcome.ok:
            print(f"{prefix} ok    {outcome.relative_file} ({human_size(outcome.bytes)})")
        else:
            print(f"{prefix} FAIL  {outcome.source_url[:90]} -- {outcome.error}")

    if args.dry_run:
        for i, url in enumerate(unique_urls):
            download_one(url, i, out_dir, limiter, args.timeout, args.retries, args.max_bytes, True)
        print("\nDry run only: nothing was downloaded.")
        return 0
    else:
        with ThreadPoolExecutor(max_workers=max(1, args.concurrency)) as pool:
            futures = {
                pool.submit(
                    download_one,
                    url,
                    i,
                    out_dir,
                    limiter,
                    args.timeout,
                    args.retries,
                    args.max_bytes,
                    False,
                ): url
                for i, url in enumerate(unique_urls)
            }
            for future in as_completed(futures):
                try:
                    outcome = future.result()
                except Exception as exc:  # defensive: never let one URL kill the run
                    outcome = DownloadOutcome(source_url=futures[future], error=f"unexpected: {exc}")
                outcomes.append(outcome)
                report(outcome)

    stats.duration_seconds = round(time.monotonic() - start, 2)
    stats.finished = datetime.now(timezone.utc).isoformat(timespec="seconds")
    stats.ok = sum(1 for o in outcomes if o.ok and not o.skipped)
    stats.skipped = sum(1 for o in outcomes if o.skipped)
    stats.failed = sum(1 for o in outcomes if not o.ok)

    print()
    print(f"Done in {stats.duration_seconds}s: {stats.ok} downloaded, {stats.skipped} skipped, {stats.failed} failed")

    if not args.dry_run:
        outcomes_sorted = sorted(outcomes, key=lambda o: o.source_url)
        manifest_path = out_dir / "manifest.json"
        manifest = {
            "generated_at": stats.finished,
            "input": str(input_path),
            "stats": {
                "total": stats.total,
                "downloaded": stats.ok,
                "skipped": stats.skipped,
                "failed": stats.failed,
                "duration_seconds": stats.duration_seconds,
            },
            "files": [
                {
                    "source_url": o.source_url,
                    "file": o.relative_file,
                    "bytes": o.bytes,
                    "sha256": o.sha256,
                    "content_type": o.content_type,
                    "final_url": o.final_url,
                    "skipped_existing": o.skipped,
                }
                for o in outcomes_sorted
                if o.ok
            ],
            "failed": [{"source_url": o.source_url, "error": o.error} for o in outcomes_sorted if not o.ok],
        }
        manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        print(f"Manifest: {manifest_path}")
        if stats.failed:
            failed_path = out_dir / "failed.txt"
            failed_path.write_text(
                "\n".join(f"{o.source_url}\t{o.error}" for o in outcomes_sorted if not o.ok) + "\n",
                encoding="utf-8",
            )
            print(f"Failed list: {failed_path}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="discord_favorites_downloader.py",
        description="Download your Discord favorite GIFs from the data you copy out of Discord's network tab.",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument(
        "-i",
        "--input",
        default=None,
        help="Input file or folder (default: look for data.json in the current folder)",
    )
    parser.add_argument("-o", "--output", default="downloads", help="Output folder")
    parser.add_argument("-c", "--concurrency", type=int, default=6, help="Parallel downloads")
    parser.add_argument("--delay", type=float, default=0.15, help="Minimum seconds between requests to the same domain")
    parser.add_argument("--timeout", type=float, default=30.0, help="Per-request timeout in seconds")
    parser.add_argument("--retries", type=int, default=2, help="Retries for 429/5xx/network errors")
    parser.add_argument("--max-bytes", type=int, default=200 * 1024 * 1024, help="Skip files larger than this (bytes)")
    parser.add_argument("--limit", type=int, default=0, help="Only process the first N URLs (0 = all)")
    parser.add_argument("--dry-run", action="store_true", help="Show the URLs/candidates that would be downloaded")
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return run(args)
    except KeyboardInterrupt:
        print("\ninterrupted", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
