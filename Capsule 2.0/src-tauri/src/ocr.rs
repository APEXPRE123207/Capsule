// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207)
// Licensed under the MIT License.

//! Offline Windows native OCR using Windows.Media.Ocr.OcrEngine.
//! Accepts either a local image file path or a PNG/JPEG base64 data URL.

#[cfg(windows)]
mod imp {
    use base64::{engine::general_purpose::STANDARD, Engine};
    use windows::core::HSTRING;
    use windows::Globalization::Language;
    use windows::Graphics::Imaging::BitmapDecoder;
    use windows::Media::Ocr::OcrEngine;
    use windows::Storage::Streams::{DataWriter, InMemoryRandomAccessStream};
    use windows::Storage::{FileAccessMode, StorageFile};

    fn create_engine(lang: Option<&str>) -> Result<OcrEngine, String> {
        if let Some(tag) = lang.filter(|s| !s.trim().is_empty() && *s != "auto") {
            if let Ok(language) = Language::CreateLanguage(&HSTRING::from(tag)) {
                if let Ok(engine) = OcrEngine::TryCreateFromLanguage(&language) {
                    return Ok(engine);
                }
            }
        }
        OcrEngine::TryCreateFromUserProfileLanguages()
            .map_err(|e| format!("OCR engine unavailable: {e}"))
    }

    pub fn ocr_file(path: &str, lang: Option<&str>) -> Result<String, String> {
        let engine = create_engine(lang)?;
        let file = StorageFile::GetFileFromPathAsync(&HSTRING::from(path))
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let stream = file
            .OpenAsync(FileAccessMode::Read)
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let decoder = BitmapDecoder::CreateAsync(&stream)
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let bitmap = decoder
            .GetSoftwareBitmapAsync()
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let result = engine
            .RecognizeAsync(&bitmap)
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        result.Text().map(|h| h.to_string()).map_err(|e| e.to_string())
    }

    pub fn ocr_bytes(bytes: &[u8], lang: Option<&str>) -> Result<String, String> {
        let engine = create_engine(lang)?;
        let stream = InMemoryRandomAccessStream::new().map_err(|e| e.to_string())?;
        let writer = DataWriter::CreateDataWriter(&stream).map_err(|e| e.to_string())?;
        writer.WriteBytes(bytes).map_err(|e| e.to_string())?;
        writer.StoreAsync().and_then(|op| op.join()).map_err(|e| e.to_string())?;
        writer.FlushAsync().and_then(|op| op.join()).map_err(|e| e.to_string())?;
        writer.DetachStream().map_err(|e| e.to_string())?;
        stream.Seek(0).map_err(|e| e.to_string())?;
        let decoder = BitmapDecoder::CreateAsync(&stream)
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let bitmap = decoder
            .GetSoftwareBitmapAsync()
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        let result = engine
            .RecognizeAsync(&bitmap)
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        result.Text().map(|h| h.to_string()).map_err(|e| e.to_string())
    }

    pub fn ocr_data_url(data_url: &str, lang: Option<&str>) -> Result<String, String> {
        let b64 = data_url
            .split_once(',')
            .map(|(_, rest)| rest)
            .unwrap_or(data_url);
        let bytes = STANDARD.decode(b64).map_err(|e| e.to_string())?;
        ocr_bytes(&bytes, lang)
    }

    pub fn available_languages() -> Vec<String> {
        let Ok(list) = OcrEngine::AvailableRecognizerLanguages() else {
            return Vec::new();
        };
        list.into_iter()
            .filter_map(|l| l.LanguageTag().ok().map(|h| h.to_string()))
            .collect()
    }
}

pub fn recognize_file(path: &str, lang: Option<&str>) -> Result<String, String> {
    #[cfg(windows)]
    {
        imp::ocr_file(path, lang)
    }
    #[cfg(not(windows))]
    {
        let _ = (path, lang);
        Err("Windows OCR is only supported on Windows".into())
    }
}

pub fn recognize_data_url(data_url: &str, lang: Option<&str>) -> Result<String, String> {
    #[cfg(windows)]
    {
        imp::ocr_data_url(data_url, lang)
    }
    #[cfg(not(windows))]
    {
        let _ = (data_url, lang);
        Err("Windows OCR is only supported on Windows".into())
    }
}

pub fn available_languages() -> Vec<String> {
    #[cfg(windows)]
    {
        imp::available_languages()
    }
    #[cfg(not(windows))]
    {
        Vec::new()
    }
}
