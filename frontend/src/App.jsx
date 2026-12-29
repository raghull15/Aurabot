import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import Message from "./components/message";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;
const MAX_FILE_MB = 8;
const photo = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80`;

const SHOWCASE = [
  { name: "Sony WH-1000XM5", cat: "Headphones", price: "₹2,990", img: photo("1618366712010-f4ae9c647dcb", 1000) },
  { name: "Apple AirPods Pro 2", cat: "Earbuds", price: "₹2,499", img: photo("1590658268037-6bf12165a8df") },
  { name: "Samsung Galaxy Tab S9", cat: "Tablet", price: "₹7,499", img: photo("1629131726692-1accd0c53ce0") },
  { name: "Logitech MX Master 3S", cat: "Mouse", price: "₹999", img: photo("1615663245857-ac93bb7c39e7") },
];

const ACTIONS = [
  ["Find products", "Show me the best gadgets available"],
  ["Compare prices", "Compare Sony headphones vs Apple AirPods"],
  ["Top rated", "What are the highest rated products?"],
  ["Gift ideas", "Gift ideas under ₹5000"],
  ["Best deals", "Show me the best deals right now"],
  ["Trending", "What's trending right now?"],
];

const SUGGESTIONS = ["Phone under ₹20K", "Laptop for coding", "Gaming Mouse", "Wireless Earbuds", "Best monitor", "Smart watch"];

function savedTheme() {
  try { return localStorage.getItem("aura-theme") || "light"; } catch { return "light"; }
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(savedTheme);
  const [opened, setOpened] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const bodyRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("aura-theme", theme); } catch { /* storage blocked */ }
  }, [theme]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, loading, opened]);

  useEffect(() => {
    const check = () =>
      axios.get(`${API_URL}/health`).then(() => setIsOnline(true), () => setIsOnline(false));
    check();
    const id = setInterval(check, 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpened(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const send = async (override) => {
    const text = override || input;
    const file = attachment;
    if ((!text.trim() && !file) || loading) return;
    const userMsg = {
      sender: "user",
      text: text || (file.type === "application/pdf" ? "Sent a PDF" : "Sent an image"),
      attachmentPreview: file && { type: file.type, previewUrl: file.previewUrl, name: file.name },
    };
    setMessages((m) => [...m, userMsg]);
    if (!override) setInput("");
    setAttachment(null);
    setLoading(true);
    try {
      let body = { message: text };
      if (file) {
        body = new FormData();
        body.append("message", text);
        body.append("file", file.file);
      }
      const res = await axios.post(`${API_URL}/chat`, body);
      setMessages((m) => [...m, { sender: "bot", text: res.data.message, products: res.data.products }]);
    } catch {
      setMessages((m) => [...m, { sender: "bot", text: "Something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  const ask = (q) => { setOpened(true); send(q); };
  const say = (text) => setMessages((m) => [...m, { sender: "bot", text }]);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    if (!isImage && file.type !== "application/pdf") return say("Please attach an image or a PDF.");
    if (file.size > MAX_FILE_MB * 1024 * 1024) return say(`Please attach a file under ${MAX_FILE_MB}MB.`);
    setAttachment({ file, name: file.name, type: file.type, previewUrl: isImage ? URL.createObjectURL(file) : null });
  };

  const [lead, ...rest] = SHOWCASE;
  const dark = theme === "dark";

  return (
    <MotionConfig reducedMotion="user">
      <header className="nav">
        <a className="brand" href="#top">Aura</a>
        <nav>
          <a href="#picks">Picks</a>
          <a href="#browse">Browse</a>
        </nav>
        <button className="link-btn" onClick={() => setTheme(dark ? "light" : "dark")}>
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </header>

      <main id="top">
        <section className="hero">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <h1>Good things, chosen well.</h1>
            <p>Tell Aura what you need and your budget. Compare the options and pick with confidence.</p>
            <div className="hero-actions">
              <button className="btn" onClick={() => setOpened(true)}>Ask Aura</button>
              <a className="link-btn" href="#picks">See the picks</a>
            </div>
          </motion.div>
          <button className="hero-figure" onClick={() => ask(`Tell me about ${lead.name}`)}>
            <img src={lead.img} alt={lead.name} />
            <span className="hero-tag"><b>{lead.name}</b><span>{lead.price}</span></span>
          </button>
        </section>

        <section className="section" id="picks">
          <h2>Worth a closer look</h2>
          <div className="picks">
            {rest.map((p) => (
              <button className="pick" key={p.name} onClick={() => ask(`Tell me about ${p.name}`)}>
                <span className="pick-img"><img src={p.img} alt="" loading="lazy" /></span>
                <b>{p.name}</b>
                <span className="pick-meta"><span>{p.cat}</span><span>{p.price}</span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="section browse" id="browse">
          <h2>What are you after?</h2>
          <ul>
            {SUGGESTIONS.map((s) => (
              <li key={s}><button onClick={() => ask(s)}>{s}</button></li>
            ))}
          </ul>
        </section>
      </main>

      <footer><span className="brand">Aura</span><span>Aura can make mistakes. Please verify details.</span></footer>

      {!opened && <button className="btn fab" onClick={() => setOpened(true)}>Ask Aura</button>}

      <AnimatePresence>
        {opened && (
          <motion.div key="shade" className="shade" onClick={() => setOpened(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
        {opened && (
          <motion.aside key="chat" className="chat" role="dialog" aria-label="Aura Assistant" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <div className="chat-head">
              <div>
                <strong>Aura Assistant</strong>
                <span className={`status ${isOnline ? "on" : ""}`}>{isOnline ? "Online" : "Offline"}</span>
              </div>
              <button className="link-btn" onClick={() => setOpened(false)}>Close</button>
            </div>

            <div className="chat-body" ref={bodyRef}>
              {messages.length === 0 ? (
                <div className="welcome">
                  <h3>What can I help you find?</h3>
                  {ACTIONS.map(([label, q]) => (
                    <button key={label} disabled={!isOnline} onClick={() => send(q)}>{label}</button>
                  ))}
                </div>
              ) : (
                messages.map((m, i) => <Message key={i} {...m} onAsk={send} />)
              )}
              {loading && <Message sender="bot" animating />}
            </div>

            {attachment && (
              <div className="attached">
                <span>{attachment.name}</span>
                <button className="link-btn" onClick={() => {
                  if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
                  setAttachment(null);
                }}>Remove</button>
              </div>
            )}
            <div className="composer">
              <input type="file" ref={fileRef} accept="image/*,application/pdf" onChange={onFile} hidden />
              <button className="link-btn" onClick={() => fileRef.current.click()} disabled={!isOnline || loading}>Attach</button>
              <input
                aria-label="Message"
                placeholder={isOnline ? "Ask about any product" : "Assistant is offline"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                disabled={!isOnline || loading}
              />
              <button className="btn" onClick={() => send()} disabled={!isOnline || loading || (!input.trim() && !attachment)}>Send</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
