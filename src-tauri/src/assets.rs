// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Minimal localhost HTTP range server for local album videos, SVGs, and background media.
//! Uses std::net::TcpListener with random session tokens (no extra HTTP crate).

use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use sha2::{Digest, Sha256};
use std::fs::File;
use std::io::{BufRead, BufReader, Read, Seek, SeekFrom, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use std::thread;

struct AssetServer {
    port: u16,
    secret: [u8; 32],
}

static SERVER: OnceLock<Result<AssetServer, String>> = OnceLock::new();

fn start_server() -> Result<AssetServer, String> {
    let listener = TcpListener::bind("127.0.0.1:0").map_err(|e| e.to_string())?;
    let port = listener.local_addr().map_err(|e| e.to_string())?.port();
    let secret: [u8; 32] = rand::random();

    thread::Builder::new()
        .name("capsule-assets".into())
        .spawn(move || {
            for stream in listener.incoming().flatten() {
                let s = secret;
                thread::spawn(move || {
                    let _ = handle_connection(stream, &s);
                });
            }
        })
        .map_err(|e| e.to_string())?;

    Ok(AssetServer { port, secret })
}

fn sign(encoded: &str, secret: &[u8; 32]) -> String {
    let mut h = Sha256::new();
    h.update(secret);
    h.update(encoded.as_bytes());
    URL_SAFE_NO_PAD.encode(h.finalize())
}

fn const_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

pub fn asset_url(path: &Path) -> Result<String, String> {
    let canonical = path.canonicalize().map_err(|e| e.to_string())?;
    if !canonical.is_file() {
        return Err("Not a regular file".into());
    }
    let server = SERVER.get_or_init(start_server).as_ref().map_err(Clone::clone)?;
    let encoded = URL_SAFE_NO_PAD.encode(canonical.to_string_lossy().as_bytes());
    let sig = sign(&encoded, &server.secret);
    Ok(format!("http://127.0.0.1:{}/{}.{}", server.port, encoded, sig))
}

fn parse_range(header: Option<&str>, total: u64) -> Option<(u64, u64, bool)> {
    let Some(raw) = header else {
        return Some((0, total.saturating_sub(1), false));
    };
    let spec = raw.trim().strip_prefix("bytes=")?;
    let (s_str, e_str) = spec.split_once('-')?;
    if total == 0 {
        return None;
    }
    if s_str.is_empty() {
        let suffix: u64 = e_str.trim().parse().ok()?;
        let start = total.saturating_sub(suffix);
        return Some((start, total - 1, true));
    }
    let start: u64 = s_str.trim().parse().ok()?;
    if start >= total {
        return None;
    }
    let end = if e_str.trim().is_empty() {
        total - 1
    } else {
        e_str.trim().parse::<u64>().ok()?.min(total - 1)
    };
    if end < start {
        return None;
    }
    Some((start, end, true))
}

fn mime_type(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_ascii_lowercase()
        .as_str()
    {
        "jpg" | "jpeg" | "jfif" => "image/jpeg",
        "png" => "image/png",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "bmp" => "image/bmp",
        "svg" => "image/svg+xml",
        "ico" => "image/x-icon",
        "tif" | "tiff" => "image/tiff",
        "mp4" | "m4v" => "video/mp4",
        "webm" => "video/webm",
        "mov" => "video/quicktime",
        "mkv" => "video/x-matroska",
        "avi" => "video/x-msvideo",
        _ => "application/octet-stream",
    }
}

fn handle_connection(mut stream: TcpStream, secret: &[u8; 32]) -> std::io::Result<()> {
    let mut reader = BufReader::new(stream.try_clone()?);
    let mut request_line = String::new();
    if reader.read_line(&mut request_line)? == 0 {
        return Ok(());
    }
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let url = parts.next().unwrap_or("");

    let mut range_header = None;
    loop {
        let mut line = String::new();
        if reader.read_line(&mut line)? == 0 || line == "\r\n" || line == "\n" {
            break;
        }
        if let Some((name, val)) = line.split_once(':') {
            if name.trim().eq_ignore_ascii_case("range") {
                range_header = Some(val.trim().to_owned());
            }
        }
    }

    if method != "GET" && method != "HEAD" {
        return stream.write_all(b"HTTP/1.1 405 Method Not Allowed\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    }

    let token = url.trim_start_matches('/').split('?').next().unwrap_or("");
    let Some((encoded, sig)) = token.split_once('.') else {
        return stream.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    };
    let expected = sign(encoded, secret);
    if !const_eq(sig.as_bytes(), expected.as_bytes()) {
        return stream.write_all(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    }
    let Ok(bytes) = URL_SAFE_NO_PAD.decode(encoded) else {
        return stream.write_all(b"HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    };
    let Ok(path_str) = String::from_utf8(bytes) else {
        return stream.write_all(b"HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    };
    let path = PathBuf::from(path_str);
    let Ok(mut file) = File::open(&path) else {
        return stream.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    };
    let total = file.metadata()?.len();
    let Some((start, end, partial)) = parse_range(range_header.as_deref(), total) else {
        let resp = format!(
            "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */{total}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
        );
        return stream.write_all(resp.as_bytes());
    };
    let len = if total == 0 { 0 } else { end - start + 1 };
    let status = if partial { "206 Partial Content" } else { "200 OK" };
    let mut header = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {}\r\nContent-Length: {len}\r\nAccept-Ranges: bytes\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: private, max-age=3600\r\n",
        mime_type(&path)
    );
    if partial {
        header.push_str(&format!("Content-Range: bytes {start}-{end}/{total}\r\n"));
    }
    header.push_str("Connection: close\r\n\r\n");
    stream.write_all(header.as_bytes())?;

    if method == "HEAD" || len == 0 {
        return Ok(());
    }

    file.seek(SeekFrom::Start(start))?;
    let mut remaining = len;
    let mut buf = [0u8; 64 * 1024];
    while remaining > 0 {
        let to_read = (remaining as usize).min(buf.len());
        let n = file.read(&mut buf[..to_read])?;
        if n == 0 {
            break;
        }
        stream.write_all(&buf[..n])?;
        remaining -= n as u64;
    }
    Ok(())
}
