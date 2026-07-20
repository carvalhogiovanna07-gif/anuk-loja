import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Sparkles,
  Feather,
  Gem,
  Gift,
  Instagram,
  Menu,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";

/* ---------- Brand tokens ---------- */
const C = {
  bg: "#F8F1E4",
  bgAlt: "#F1E6D3",
  card: "#FFFFFF",
  ink: "#463320",
  inkSoft: "#8A7862",
  gold: "#AD8641",
  goldDeep: "#7C5D2B",
  line: "rgba(70,51,32,0.14)",
  cream: "#FBF7EF",
};
const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const BODY = "'Jost', 'Helvetica Neue', sans-serif";
const WHATSAPP_NUMBER = "5511989575601";

/* ---------- Product data (placeholders — trocar por fotos/itens reais) ---------- */
const CATEGORIES = ["Colares", "Pulseiras", "Brincos", "Anéis"];

const PRODUCTS = [
  { id: 1, name: "Colar Ponto de Luz", category: "Colares", price: 129.9, tone: 0, desc: "Corrente fina em prata 925 com pingente cristalino que captura a luz a cada movimento." },
  { id: 2, name: "Colar Coração Duplo", category: "Colares", price: 149.9, tone: 1, desc: "Dois corações entrelaçados, um clássico atemporal para usar todos os dias." },
  { id: 3, name: "Colar Elos Delicados", category: "Colares", price: 139.9, tone: 2, desc: "Elos miúdos e regulares, discretos o bastante para se tornarem parte de você." },
  { id: 4, name: "Colar Medalha Sol", category: "Colares", price: 169.9, tone: 0, desc: "Medalha texturizada inspirada em raios de sol, feita para brilhar sem exagero." },
  { id: 5, name: "Pulseira Charme Quadrado", category: "Pulseiras", price: 119.9, tone: 1, desc: "Corrente com bolinhas e charme quadrado texturizado — leve, delicada e confortável." },
  { id: 6, name: "Pulseira Bolinhas", category: "Pulseiras", price: 99.9, tone: 2, desc: "Pequenas esferas de prata alinhadas em uma corrente fina e versátil." },
  { id: 7, name: "Pulseira Corrente Fina", category: "Pulseiras", price: 89.9, tone: 0, desc: "O básico essencial: uma corrente fina que combina com qualquer combinação de peças." },
  { id: 8, name: "Brinco Argola Lisa", category: "Brincos", price: 79.9, tone: 1, desc: "Argola pequena e lisa, o brinco que nunca sai do lugar nem do estilo." },
  { id: 9, name: "Brinco Ponto de Luz", category: "Brincos", price: 69.9, tone: 2, desc: "Um pequeno brilho no lóbulo — discreto de dia, marcante à noite." },
  { id: 10, name: "Brinco Pérola Vitoriana", category: "Brincos", price: 94.9, tone: 0, desc: "Pérola sintética emoldurada em prata, com um toque romântico e clássico." },
  { id: 11, name: "Anel Solitário", category: "Anéis", price: 109.9, tone: 1, desc: "Um cristal central sobre aro fino — simples, elegante, presente perfeito." },
  { id: 12, name: "Anel Trançado", category: "Anéis", price: 99.9, tone: 2, desc: "Textura trançada em prata 925, para empilhar ou usar sozinho." },
];

const TONES = [
  { a: "#F3E7D2", b: "#EAD9BC" },
  { a: "#F1E4E2", b: "#E5CFC9" },
  { a: "#EDE7DA", b: "#DCCFB3" },
];

const formatBRL = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* ---------- Product placeholder art ---------- */
function ProductArt({ tone = 0, size = "normal" }) {
  const t = TONES[tone % TONES.length];
  return (
    <div
      className="relative w-full aspect-square overflow-hidden flex items-center justify-center"
      style={{ background: `radial-gradient(circle at 30% 30%, ${t.a}, ${t.b})` }}
    >
      <Sparkles
        className="absolute top-3 right-3 opacity-40"
        size={size === "large" ? 20 : 14}
        color={C.goldDeep}
      />
      <Gem
        size={size === "large" ? 72 : 40}
        color={C.goldDeep}
        strokeWidth={1}
        style={{ opacity: 0.55 }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 text-center pb-2 tracking-[0.25em] text-[9px]"
        style={{ color: C.goldDeep, opacity: 0.5, fontFamily: BODY }}
      >
        ANUK &amp; CO.
      </div>
    </div>
  );
}

/* ---------- Main App ---------- */
export default function AnukStore() {
  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Jost:wght@300;400;500;600&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  const [cart, setCart] = useState([]); // {id, qty}
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [view, setView] = useState("store"); // store | checkout
  const [toast, setToast] = useState("");
  const [orderSent, setOrderSent] = useState(false);
  const catalogRef = useRef(null);

  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    cep: "",
    pagamento: "Pix",
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (id, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { id, qty }];
    });
    const p = PRODUCTS.find((p) => p.id === id);
    showToast(`${p.name} adicionado ✦`);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const cartItems = useMemo(
    () =>
      cart
        .map((c) => ({ ...c, product: PRODUCTS.find((p) => p.id === c.id) }))
        .filter((c) => c.product),
    [cart]
  );
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotal = cartItems.reduce((s, i) => s + i.qty * i.product.price, 0);

  const filteredProducts =
    activeCategory === "Todos"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const scrollToCatalog = () => {
    setMenuOpen(false);
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const formValid =
    form.nome.trim() &&
    form.telefone.trim() &&
    form.rua.trim() &&
    form.numero.trim() &&
    form.bairro.trim() &&
    form.cidade.trim();

  const sendOrder = () => {
    if (!formValid || cartItems.length === 0) return;
    const lines = [
      "Olá! Gostaria de finalizar meu pedido na ANUK & CO. ✦",
      "",
      "Itens:",
      ...cartItems.map(
        (i) => `• ${i.product.name} (x${i.qty}) — ${formatBRL(i.product.price * i.qty)}`
      ),
      "",
      `Total: ${formatBRL(subtotal)}`,
      "",
      `Nome: ${form.nome}`,
      `Telefone: ${form.telefone}`,
      `Endereço: ${form.rua}, ${form.numero} - ${form.bairro}, ${form.cidade}${
        form.cep ? " - CEP " + form.cep : ""
      }`,
      `Pagamento: ${form.pagamento}`,
    ];
    const msg = encodeURIComponent(lines.join("\n"));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
    setOrderSent(true);
  };

  return (
    <div style={{ background: C.bg, fontFamily: BODY, color: C.ink }} className="min-h-screen w-full">
      {/* ---------- Header ---------- */}
      <header
        className="sticky top-0 z-40 backdrop-blur"
        style={{ background: "rgba(248,241,228,0.9)", borderBottom: `1px solid ${C.line}` }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 py-3">
          <button
            className="md:hidden p-2 -ml-2"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menu"
          >
            <Menu size={22} color={C.ink} />
          </button>

          <div
            className="text-center leading-none select-none"
            style={{ fontFamily: DISPLAY }}
          >
            <div className="text-2xl md:text-3xl tracking-wide" style={{ color: C.ink }}>
              ANUK
            </div>
            <div className="text-[9px] md:text-[10px] tracking-[0.35em]" style={{ color: C.gold }}>
              &amp; CO.
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm tracking-wide" style={{ color: C.ink }}>
            <button onClick={scrollToCatalog} className="hover:opacity-60 transition">
              Coleção
            </button>
            <a href="#sobre" className="hover:opacity-60 transition">
              Sobre
            </a>
          </nav>

          <button
            className="relative p-2"
            onClick={() => {
              setView("store");
              setCartOpen(true);
            }}
            aria-label="Carrinho"
          >
            <ShoppingBag size={22} color={C.ink} />
            {cartCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 text-[10px] w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: C.gold, color: "white" }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden flex flex-col px-5 pb-4 gap-3 text-sm" style={{ borderTop: `1px solid ${C.line}` }}>
            <button onClick={scrollToCatalog} className="text-left pt-3">
              Coleção
            </button>
            <a href="#sobre" onClick={() => setMenuOpen(false)} className="text-left">
              Sobre
            </a>
          </div>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="max-w-6xl mx-auto px-5 pt-14 pb-10 md:pt-20 md:pb-16 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <div className="flex items-center gap-2 mb-4" style={{ color: C.gold }}>
            <Sparkles size={16} />
            <span className="text-xs tracking-[0.3em]" style={{ fontFamily: BODY }}>
              PRATA 925
            </span>
          </div>
          <h1
            className="text-4xl md:text-6xl leading-[1.05] mb-5"
            style={{ fontFamily: DISPLAY, color: C.ink }}
          >
            Elegância que{" "}
            <span style={{ color: C.gold, fontStyle: "italic" }}>transforma</span>.
          </h1>
          <p className="text-sm md:text-base mb-8" style={{ color: C.inkSoft, maxWidth: "34ch" }}>
            Minimalista, delicado e feito para realçar sua essência.
          </p>
          <button
            onClick={scrollToCatalog}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm tracking-widest transition hover:opacity-90"
            style={{ border: `1px solid ${C.gold}`, color: C.goldDeep }}
          >
            EU QUERO <span style={{ color: C.gold }}>♥</span>
          </button>
        </div>

        <div className="relative">
          <div
            className="rounded-[2rem] overflow-hidden"
            style={{ boxShadow: "0 30px 60px -30px rgba(70,51,32,0.35)" }}
          >
            <ProductArt tone={0} size="large" />
          </div>
          <div
            className="hidden sm:block absolute -bottom-6 -right-6 w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden"
            style={{ border: `4px solid ${C.cream}`, boxShadow: "0 15px 30px -10px rgba(70,51,32,0.4)" }}
          >
            <ProductArt tone={1} />
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section style={{ background: C.bgAlt, borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { icon: Sparkles, label: "Brilho", bold: "Duradouro" },
            { icon: Feather, label: "Leve, delicado", bold: "e confortável" },
            { icon: Gem, label: "Design exclusivo", bold: "e atemporal" },
            { icon: Gift, label: "Perfeito para", bold: "presentear" },
          ].map(({ icon: Icon, label, bold }, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Icon size={26} color={C.gold} strokeWidth={1.4} />
              <p className="text-xs md:text-sm" style={{ color: C.ink }}>
                {label}
                <br />
                <span className="font-medium">{bold}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Catalog ---------- */}
      <section ref={catalogRef} className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] mb-2" style={{ color: C.gold }}>
            NOSSA COLEÇÃO
          </p>
          <h2 className="text-3xl md:text-4xl" style={{ fontFamily: DISPLAY, color: C.ink }}>
            Peças para todos os momentos
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {["Todos", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="px-4 py-1.5 rounded-full text-xs tracking-wide transition"
              style={
                activeCategory === cat
                  ? { background: C.ink, color: C.cream }
                  : { border: `1px solid ${C.line}`, color: C.inkSoft }
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-7">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="group cursor-pointer"
              onClick={() => setSelectedProduct(p)}
            >
              <div
                className="rounded-2xl overflow-hidden transition group-hover:opacity-90"
                style={{ boxShadow: "0 10px 25px -15px rgba(70,51,32,0.3)" }}
              >
                <ProductArt tone={p.tone} />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm" style={{ color: C.ink }}>
                    {p.name}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: C.gold }}>
                    {formatBRL(p.price)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(p.id);
                  }}
                  className="shrink-0 mt-0.5 w-7 h-7 rounded-full flex items-center justify-center transition hover:opacity-80"
                  style={{ border: `1px solid ${C.gold}` }}
                  aria-label={`Adicionar ${p.name}`}
                >
                  <Plus size={13} color={C.goldDeep} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- About / manifesto ---------- */}
      <section id="sobre" style={{ background: C.ink }}>
        <div className="max-w-4xl mx-auto px-5 py-16 md:py-20 text-center">
          <Sparkles size={22} color={C.gold} className="mx-auto mb-6" />
          <p
            className="text-xl md:text-3xl leading-relaxed mb-8"
            style={{ fontFamily: DISPLAY, color: C.cream, fontStyle: "italic" }}
          >
            "Assim como a água segue seu caminho, esperamos que esta peça acompanhe
            você em momentos inesquecíveis."
          </p>
          <a
            href="https://instagram.com/useanuk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm tracking-widest"
            style={{ color: C.gold }}
          >
            <Instagram size={16} /> @USEANUK
          </a>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="max-w-6xl mx-auto px-5 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs" style={{ color: C.inkSoft }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 18, color: C.ink }}>ANUK & CO.</div>
        <p>Grave seu unboxing e marque a gente lá no insta: @useanuk</p>
        <p>© {new Date().getFullYear()} ANUK & CO. — Todos os direitos reservados.</p>
      </footer>

      {/* ---------- Toast ---------- */}
      {toast && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-full text-xs flex items-center gap-2"
          style={{ background: C.ink, color: C.cream, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.4)" }}
        >
          <Check size={14} color={C.gold} /> {toast}
        </div>
      )}

      {/* ---------- Product modal ---------- */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
          style={{ background: "rgba(70,51,32,0.45)" }}
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white w-full md:max-w-md rounded-t-3xl md:rounded-3xl overflow-hidden"
            style={{ background: C.card }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <ProductArt tone={selectedProduct.tone} size="large" />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.85)" }}
              >
                <X size={16} color={C.ink} />
              </button>
            </div>
            <div className="p-6">
              <p className="text-[10px] tracking-[0.25em] mb-1" style={{ color: C.gold }}>
                {selectedProduct.category.toUpperCase()}
              </p>
              <h3 className="text-2xl mb-2" style={{ fontFamily: DISPLAY, color: C.ink }}>
                {selectedProduct.name}
              </h3>
              <p className="text-sm mb-4" style={{ color: C.inkSoft }}>
                {selectedProduct.desc}
              </p>
              <p className="text-lg mb-5" style={{ color: C.gold, fontFamily: DISPLAY }}>
                {formatBRL(selectedProduct.price)}
              </p>
              <button
                onClick={() => {
                  addToCart(selectedProduct.id);
                  setSelectedProduct(null);
                }}
                className="w-full py-3 rounded-full text-sm tracking-widest transition hover:opacity-90"
                style={{ background: C.ink, color: C.cream }}
              >
                ADICIONAR AO CARRINHO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Cart drawer ---------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(70,51,32,0.45)" }} onClick={() => setCartOpen(false)}>
          <div
            className="w-full max-w-sm h-full flex flex-col"
            style={{ background: C.cream }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${C.line}` }}>
              <h3 className="text-lg" style={{ fontFamily: DISPLAY, color: C.ink }}>
                {view === "checkout" ? "Finalizar pedido" : "Sua sacola"}
              </h3>
              <button onClick={() => setCartOpen(false)} aria-label="Fechar">
                <X size={18} color={C.ink} />
              </button>
            </div>

            {view === "store" ? (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {cartItems.length === 0 ? (
                    <p className="text-sm text-center mt-10" style={{ color: C.inkSoft }}>
                      Sua sacola está vazia.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {cartItems.map((i) => (
                        <div key={i.id} className="flex gap-3">
                          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                            <ProductArt tone={i.product.tone} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm" style={{ color: C.ink }}>
                                {i.product.name}
                              </p>
                              <button onClick={() => removeFromCart(i.id)} aria-label="Remover">
                                <X size={14} color={C.inkSoft} />
                              </button>
                            </div>
                            <p className="text-xs mb-2" style={{ color: C.gold }}>
                              {formatBRL(i.product.price)}
                            </p>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updateQty(i.id, -1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ border: `1px solid ${C.line}` }}
                              >
                                <Minus size={11} color={C.ink} />
                              </button>
                              <span className="text-xs w-4 text-center">{i.qty}</span>
                              <button
                                onClick={() => updateQty(i.id, 1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ border: `1px solid ${C.line}` }}
                              >
                                <Plus size={11} color={C.ink} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="px-5 py-5" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div className="flex items-center justify-between mb-4 text-sm">
                    <span style={{ color: C.inkSoft }}>Subtotal</span>
                    <span style={{ color: C.ink, fontFamily: DISPLAY, fontSize: 18 }}>
                      {formatBRL(subtotal)}
                    </span>
                  </div>
                  <button
                    disabled={cartItems.length === 0}
                    onClick={() => setView("checkout")}
                    className="w-full py-3 rounded-full text-sm tracking-widest flex items-center justify-center gap-2 transition disabled:opacity-40"
                    style={{ background: C.ink, color: C.cream }}
                  >
                    IR PARA O CHECKOUT <ChevronRight size={14} />
                  </button>
                </div>
              </>
            ) : orderSent ? (
              <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
                <Check size={36} color={C.gold} />
                <p style={{ fontFamily: DISPLAY, fontSize: 22, color: C.ink }}>
                  Pedido enviado!
                </p>
                <p className="text-sm" style={{ color: C.inkSoft }}>
                  Abrimos o WhatsApp com o resumo do seu pedido. Nossa equipe vai confirmar
                  os próximos passos por lá.
                </p>
                <button
                  onClick={() => {
                    setCart([]);
                    setOrderSent(false);
                    setView("store");
                    setCartOpen(false);
                  }}
                  className="mt-2 px-6 py-2.5 rounded-full text-xs tracking-widest"
                  style={{ border: `1px solid ${C.gold}`, color: C.goldDeep }}
                >
                  CONTINUAR COMPRANDO
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <button
                    onClick={() => setView("store")}
                    className="flex items-center gap-1 text-xs mb-4"
                    style={{ color: C.inkSoft }}
                  >
                    <ChevronLeft size={14} /> Voltar à sacola
                  </button>

                  <div className="flex flex-col gap-3">
                    {[
                      { key: "nome", label: "Nome completo" },
                      { key: "telefone", label: "Telefone / WhatsApp" },
                      { key: "rua", label: "Rua" },
                      { key: "numero", label: "Número" },
                      { key: "bairro", label: "Bairro" },
                      { key: "cidade", label: "Cidade" },
                      { key: "cep", label: "CEP (opcional)" },
                    ].map((f) => (
                      <label key={f.key} className="text-xs" style={{ color: C.inkSoft }}>
                        {f.label}
                        <input
                          value={form[f.key]}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-lg text-sm outline-none"
                          style={{ border: `1px solid ${C.line}`, background: "white", color: C.ink }}
                        />
                      </label>
                    ))}

                    <div>
                      <p className="text-xs mb-1.5" style={{ color: C.inkSoft }}>
                        Forma de pagamento
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {["Pix", "Cartão", "Combinar"].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setForm({ ...form, pagamento: opt })}
                            className="px-3 py-1.5 rounded-full text-xs"
                            style={
                              form.pagamento === opt
                                ? { background: C.ink, color: C.cream }
                                : { border: `1px solid ${C.line}`, color: C.inkSoft }
                            }
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-5" style={{ borderTop: `1px solid ${C.line}` }}>
                  <div className="flex items-center justify-between mb-4 text-sm">
                    <span style={{ color: C.inkSoft }}>Total</span>
                    <span style={{ color: C.ink, fontFamily: DISPLAY, fontSize: 18 }}>
                      {formatBRL(subtotal)}
                    </span>
                  </div>
                  <button
                    disabled={!formValid}
                    onClick={sendOrder}
                    className="w-full py-3 rounded-full text-sm tracking-widest transition disabled:opacity-40"
                    style={{ background: C.gold, color: "white" }}
                  >
                    ENVIAR PEDIDO PELO WHATSAPP
                  </button>
                  <p className="text-[10px] text-center mt-2" style={{ color: C.inkSoft }}>
                    Pagamento combinado diretamente com a loja pelo WhatsApp.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
