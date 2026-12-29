import { useState } from "react";
import { motion } from "framer-motion";
import ProductCards from "./productcards";

function formatText(text) {
  return text?.split("\n").map((line, i) => (
    <span key={i}>
      {i > 0 && <br />}
      {line.split(/\*\*(.*?)\*\*/g).map((part, j) => (j % 2 ? <strong key={j}>{part}</strong> : part))}
    </span>
  ));
}

export default function Message({ sender, text, products, animating, attachmentPreview, onAsk }) {
  // Keeps the time fixed instead of changing on every re-render
  const [time] = useState(() => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

  if (animating) return <p className="typing" role="status">Aura is thinking…</p>;

  return (
    <>
      <motion.div className={`msg ${sender}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {attachmentPreview?.previewUrl && <img src={attachmentPreview.previewUrl} alt={attachmentPreview.name} />}
        <div>{formatText(text)}</div>
        <time>{time}</time>
      </motion.div>
      {products?.length > 0 && (
        <div className="products">
          {products.map((p, i) => <ProductCards key={p.id ?? i} product={p} onAsk={onAsk} />)}
        </div>
      )}
    </>
  );
}
