//! 오피스 문서 미리보기 (스프레드시트 표 · 워드 본문 텍스트)
//!
//! 스프레드시트는 [calamine](https://crates.io/crates/calamine), DOCX는 ZIP 안의
//! `word/document.xml`을 직접 읽는다. 서식은 다루지 않는다.

use std::io::Read;
use std::path::Path;

/// 시트당 미리보기 상한 — 넘으면 잘라내고 `truncated`로 알린다
const MAX_SHEET_ROWS: usize = 1000;
const MAX_SHEET_COLS: usize = 60;
const MAX_DOCX_XML_BYTES: u64 = 64 * 1024 * 1024;

#[derive(serde::Serialize, Debug)]
pub struct OfficeSheet {
    pub name: String,
    pub rows: Vec<Vec<String>>,
    pub truncated: bool,
}

/// `sheets`(스프레드시트) 또는 `text`(워드 문서) 중 하나만 채워진다
#[derive(serde::Serialize, Debug)]
pub struct OfficePreview {
    pub sheets: Vec<OfficeSheet>,
    pub text: Option<String>,
}

pub async fn read_office_preview(path: String) -> Result<OfficePreview, String> {
    tokio::task::spawn_blocking(move || read_office_preview_blocking(&path))
        .await
        .map_err(|e| format!("문서 미리보기 태스크 실패: {}", e))?
}

fn read_office_preview_blocking(path: &str) -> Result<OfficePreview, String> {
    let p = Path::new(path);
    if !p.is_file() {
        return Err("파일이 존재하지 않습니다.".to_string());
    }
    let ext = p
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_lowercase();
    match ext.as_str() {
        "docx" => Ok(OfficePreview {
            sheets: Vec::new(),
            text: Some(read_docx_text(p)?),
        }),
        "xlsx" | "xlsm" | "xlsb" | "xls" | "ods" => Ok(OfficePreview {
            sheets: read_sheets(p)?,
            text: None,
        }),
        _ => Err("지원하지 않는 문서 형식입니다.".to_string()),
    }
}

fn read_sheets(path: &Path) -> Result<Vec<OfficeSheet>, String> {
    use calamine::Reader;

    let mut workbook = calamine::open_workbook_auto(path).map_err(|e| e.to_string())?;
    let mut sheets = Vec::new();
    for name in workbook.sheet_names() {
        let Ok(range) = workbook.worksheet_range(&name) else {
            continue;
        };
        let (height, width) = range.get_size();
        let rows = range
            .rows()
            .take(MAX_SHEET_ROWS)
            .map(|row| {
                row.iter()
                    .take(MAX_SHEET_COLS)
                    .map(|cell| cell.to_string())
                    .collect()
            })
            .collect();
        sheets.push(OfficeSheet {
            name,
            rows,
            truncated: height > MAX_SHEET_ROWS || width > MAX_SHEET_COLS,
        });
    }
    Ok(sheets)
}

fn read_docx_text(path: &Path) -> Result<String, String> {
    let file = std::fs::File::open(path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;
    let entry = archive
        .by_name("word/document.xml")
        .map_err(|_| "DOCX 본문을 찾지 못했습니다.".to_string())?;
    let mut xml = String::new();
    entry
        .take(MAX_DOCX_XML_BYTES)
        .read_to_string(&mut xml)
        .map_err(|e| e.to_string())?;
    let text = docx_xml_to_text(&xml);
    if text.trim().is_empty() {
        return Err("본문 텍스트를 추출하지 못했습니다.".to_string());
    }
    Ok(text)
}

// WordprocessingML에서 본문만 뽑는다: <w:t> 내용, 단락 끝·<w:br/>은 줄바꿈, <w:tab/>은 탭.
fn docx_xml_to_text(xml: &str) -> String {
    let mut out = String::new();
    let mut in_text = false;
    let mut rest = xml;
    while let Some(open) = rest.find('<') {
        if in_text {
            out.push_str(&unescape_xml(&rest[..open]));
        }
        let Some(close) = rest[open..].find('>') else {
            break;
        };
        let tag = &rest[open + 1..open + close];
        let name = tag.split([' ', '/']).find(|s| !s.is_empty()).unwrap_or("");
        match (name, tag.starts_with('/'), tag.ends_with('/')) {
            ("w:t", false, false) => in_text = true,
            ("w:t", true, _) => in_text = false,
            ("w:p", true, _) | ("w:br", _, _) | ("w:cr", _, _) => out.push('\n'),
            ("w:tab", false, _) => out.push('\t'),
            _ => {}
        }
        rest = &rest[open + close + 1..];
    }
    out
}

fn unescape_xml(text: &str) -> String {
    if !text.contains('&') {
        return text.to_string();
    }
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(amp) = rest.find('&') {
        out.push_str(&rest[..amp]);
        let tail = &rest[amp..];
        let Some(end) = tail.find(';').filter(|&e| e <= 10) else {
            out.push('&');
            rest = &tail[1..];
            continue;
        };
        let entity = &tail[1..end];
        let decoded = match entity {
            "amp" => Some('&'),
            "lt" => Some('<'),
            "gt" => Some('>'),
            "quot" => Some('"'),
            "apos" => Some('\''),
            _ => entity
                .strip_prefix("#x")
                .and_then(|hex| u32::from_str_radix(hex, 16).ok())
                .or_else(|| entity.strip_prefix('#').and_then(|dec| dec.parse().ok()))
                .and_then(char::from_u32),
        };
        match decoded {
            Some(c) => out.push(c),
            None => out.push_str(&tail[..=end]),
        }
        rest = &tail[end + 1..];
    }
    out.push_str(rest);
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    fn write_zip(path: &Path, files: &[(&str, &str)]) {
        let mut zip = zip::ZipWriter::new(std::fs::File::create(path).unwrap());
        for (name, content) in files {
            zip.start_file(*name, zip::write::SimpleFileOptions::default())
                .unwrap();
            zip.write_all(content.as_bytes()).unwrap();
        }
        zip.finish().unwrap();
    }

    fn test_dir(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("qf_office_{}_{}", name, std::process::id()));
        std::fs::remove_dir_all(&dir).ok();
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn docx_preview_extracts_paragraph_text() {
        let dir = test_dir("docx");
        let path = dir.join("doc.docx");
        write_zip(
            &path,
            &[(
                "word/document.xml",
                r#"<?xml version="1.0"?><w:document><w:body>
<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>제목 &amp; 부제</w:t></w:r></w:p>
<w:p><w:r><w:t xml:space="preserve">첫 줄</w:t><w:tab/><w:t>탭 뒤</w:t><w:br/><w:t>&#xC904;바꿈</w:t></w:r></w:p>
</w:body></w:document>"#,
            )],
        );

        let preview = read_office_preview_blocking(&path.to_string_lossy()).unwrap();
        assert!(preview.sheets.is_empty());
        assert_eq!(
            preview.text.as_deref(),
            Some("제목 & 부제\n첫 줄\t탭 뒤\n줄바꿈\n")
        );
        std::fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn xlsx_preview_reads_sheet_rows() {
        let dir = test_dir("xlsx");
        let path = dir.join("book.xlsx");
        write_zip(
            &path,
            &[
                (
                    "[Content_Types].xml",
                    r#"<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>"#,
                ),
                (
                    "_rels/.rels",
                    r#"<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>"#,
                ),
                (
                    "xl/workbook.xml",
                    r#"<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="아이템" sheetId="1" r:id="rId1"/></sheets></workbook>"#,
                ),
                (
                    "xl/_rels/workbook.xml.rels",
                    r#"<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>"#,
                ),
                (
                    "xl/worksheets/sheet1.xml",
                    r#"<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>이름</t></is></c><c r="B1" t="inlineStr"><is><t>가격</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>검</t></is></c><c r="B2"><v>120</v></c></row></sheetData></worksheet>"#,
                ),
            ],
        );

        let preview = read_office_preview_blocking(&path.to_string_lossy()).unwrap();
        assert!(preview.text.is_none());
        assert_eq!(preview.sheets.len(), 1);
        assert_eq!(preview.sheets[0].name, "아이템");
        assert!(!preview.sheets[0].truncated);
        assert_eq!(
            preview.sheets[0].rows,
            vec![vec!["이름", "가격"], vec!["검", "120"]]
        );
        std::fs::remove_dir_all(dir).ok();
    }
}
