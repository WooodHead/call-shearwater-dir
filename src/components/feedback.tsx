import { useState, type FormEvent } from "react";

export function FeedbackWidget({ locale }: { locale: string }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    try {
      const resp = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category: "other",
          website: "",
        }),
      });
      setStatus(resp.ok ? "done" : "error");
      if (resp.ok) {
        setMessage("");
        setEmail("");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <button type="button" className="cs-btn cs-btn-outline cs-btn-sm" onClick={() => setOpen((v) => !v)}>
        {isZh ? "数据纠错与建议" : "Report pricing correction"}
      </button>
      {open && (
        <form onSubmit={onSubmit} className="cs-form" style={{ marginTop: 12 }}>
          <label>
            {isZh ? "说明（必填）" : "Message (required)"}
            <textarea rows={3} required minLength={5} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <label>
            {isZh ? "邮箱（选填）" : "Email (optional)"}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button type="submit" className="cs-btn cs-btn-accent cs-btn-sm" disabled={status === "sending"}>
              {status === "sending" ? (isZh ? "提交中..." : "Sending...") : (isZh ? "发送" : "Send")}
            </button>
            {status === "done" && <span style={{ color: "var(--cs-ok-ink)", fontSize: 13 }}>{isZh ? "已收到，感谢反馈。" : "Received. Thank you."}</span>}
            {status === "error" && <span style={{ color: "#991b1b", fontSize: 13 }}>{isZh ? "提交失败，请稍后再试。" : "Could not send. Try again."}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
