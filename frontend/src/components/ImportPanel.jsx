import React, { useState } from "react";
export default function ImportPanel() {
  const [message, setMessage] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      const file = e.currentTarget.elements.file.files[0];
      if (file.size > 1000000) throw Error("檔案上限 1 MB");
      const payload = JSON.parse(await file.text());
      if (!Array.isArray(payload.items)) throw Error("請使用範例格式");
      if (!confirm("將新增 " + payload.items.length + " 筆資料，確認匯入？"))
        return;
      const res = await fetch("/api/v1/academic-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok)
        throw Error((await res.json()).error?.message || "格式錯誤或時段衝突");
      location.reload();
    } catch (err) {
      setMessage(err.message);
    }
  }
  return (
    <details className="panel lab">
      <summary>匯入課表、修課紀錄與待辦</summary>
      <form className="form-stack" onSubmit={submit}>
        <p>使用課程目錄中的代碼。若任一筆不符合規則，整批取消。</p>
        <a download href="/sample.json">
          下載 JSON 範例
        </a>
        <input name="file" required type="file" accept=".json" />
        <button className="secondary-button">檢查並匯入</button>
        <span role="status">{message}</span>
      </form>
    </details>
  );
}
