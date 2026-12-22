import React, { useEffect, useRef, useState } from "react";

export function useStudyMaterial() {
  const [document, setDocument] = useState(null);
  const [range, setRange] = useState({ first: "", last: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);

  function remove() {
    pending.current?.abort();
    pending.current = null;
    setDocument(null);
    setError("");
    setLoading(false);
  }

  async function upload(file) {
    if (!file) return;
    remove();
    if (!/\.(pptx|pdf)$/i.test(file.name) || file.size > 25 * 1024 * 1024) {
      setError(
        "請選擇 25 MB 以內的 .pptx 或 .pdf；舊版 .ppt 可先另存為 .pptx。",
      );
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/v1/study-advisor/material", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "無法讀取簡報。");
      if (pending.current !== controller) return;
      setDocument(result);
      setRange({ first: "1", last: String(result.pages.length) });
    } catch (err) {
      if (pending.current === controller)
        setError(err.message || "簡報讀取失敗，請重新選檔。");
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  }

  const first = Number(range.first),
    last = Number(range.last);
  let selection = null;
  let rangeError = "";
  if (document) {
    if (
      !Number.isInteger(first) ||
      !Number.isInteger(last) ||
      first < 1 ||
      last < first ||
      last > document.pages.length
    ) {
      rangeError = `請選擇 1 至 ${document.pages.length} 頁內的有效範圍。`;
    } else {
      const pages = document.pages.slice(first - 1, last);
      if (pages.some(Boolean))
        selection = { name: document.name, firstPage: first, pages };
      else rangeError = "所選頁面沒有可讀文字，請更換範圍。";
    }
  }
  return {
    document,
    selection,
    range,
    setRange,
    error,
    rangeError,
    loading,
    upload,
    remove,
  };
}

export default function StudyMaterialAttachment({ material, busy, online }) {
  const input = useRef(null);
  const { document, selection, range, rangeError, loading, error } = material;
  return (
    <div className="study-material">
      <input
        type="file"
        ref={input}
        hidden
        accept=".pptx,.pdf"
        aria-label="選擇簡報檔案"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          material.upload(file);
        }}
      />
      <div className="study-material-row">
        <button
          type="button"
          className="secondary-button"
          disabled={busy || loading}
          onClick={() => input.current?.click()}
        >
          {document ? "更換簡報" : "上傳簡報"}
        </button>
        {document ? (
          <>
            <strong>{document.name}</strong>
            <span>共 {document.pages.length} 頁</span>
            <button
              type="button"
              className="text-link"
              disabled={busy}
              onClick={material.remove}
            >
              移除簡報
            </button>
          </>
        ) : (
          <span role="status">
            {loading ? "正在讀取簡報文字…" : "支援 .pptx、PDF，最多 25 MB"}
          </span>
        )}
      </div>
      {error && (
        <p className="study-material-error" role="alert">
          {error}
        </p>
      )}
      {document && (
        <>
          <details>
            <summary>查看文字與選擇頁碼</summary>
            <div className="study-material-range">
              <label>
                起始頁{" "}
                <input
                  type="number"
                  min="1"
                  max={document.pages.length}
                  value={range.first}
                  disabled={busy}
                  onChange={(event) =>
                    material.setRange({ ...range, first: event.target.value })
                  }
                />
              </label>
              <label>
                結束頁{" "}
                <input
                  type="number"
                  min="1"
                  max={document.pages.length}
                  value={range.last}
                  disabled={busy}
                  onChange={(event) =>
                    material.setRange({ ...range, last: event.target.value })
                  }
                />
              </label>
            </div>
            {document.truncated && <p>較長的投影片僅保留每頁開頭 1,200 字。</p>}
            {selection && (
              <div className="study-material-pages">
                {selection.pages.map((text, index) => (
                  <p key={index}>
                    <strong>第 {selection.firstPage + index} 頁</strong>
                    {text || "本頁無可讀文字"}
                  </p>
                ))}
              </div>
            )}
          </details>
          {rangeError ? (
            <p role="alert" className="study-material-error">
              {rangeError}
            </p>
          ) : (
            <p>
              {online
                ? `送出時會將第 ${range.first}–${range.last} 頁的文字摘錄提供給線上 AI。`
                : `本機讀書建議會參考第 ${range.first}–${range.last} 頁。`}
            </p>
          )}
        </>
      )}
    </div>
  );
}
