"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Minus, Plus, ShoppingCart, Truck, X } from "lucide-react";
import { cartLimit, money, normalizeCart, photo, products, type Cart, type Product } from "../lib/catalog";
import { Delivery } from "./shipping";
import { RequestForm } from "./request-form";

const storageKey = "koleya.cart.v1";
type Page = "home" | "cart" | "delivery";
type Notice = { message: string; product?: string; key: number };
const loadCart = (): Cart => {
  try { return normalizeCart(JSON.parse(localStorage.getItem(storageKey) || "{}")); }
  catch { return {}; }
};

function Header({ page, count }: { page: Page; count: number }) {
  return <header className="site-header"><div className="wrap nav-row">
    <a href="/" className="wordmark" aria-label="Колея — главная">Колея</a>
    <nav aria-label="Основная навигация">
      <a href="/delivery" aria-current={page === "delivery" ? "page" : undefined}>Доставка</a>
      <a href="/cart" className="basket-link" aria-current={page === "cart" ? "page" : undefined}>
        Корзина <span className="basket-icon"><ShoppingCart aria-hidden="true" />{count > 0 && <span className="counter" aria-label={`Товаров в корзине: ${count}`}>{count}</span>}</span>
      </a>
    </nav>
  </div></header>;
}

function Catalog({ add }: { add: (product: Product) => void }) {
  const [engine, setEngine] = useState(0);
  const shown = products.filter(p => !engine || p.engine === engine);
  return <main>
    <section className="hero"><div className="wrap hero-inner">
      <div className="hero-copy"><h1>Мотоциклы<br/>эндуро</h1><a href="#catalog" className="hero-button">смотреть каталог</a></div>
      <img className="hero-bike" src="/bikes/hero-ktm.webp" alt="Оранжевый мотоцикл KTM эндуро" width="563" height="444" fetchPriority="high" />
    </div></section>
    <section id="catalog" className="wrap catalog" aria-labelledby="catalog-title">
      <div className="catalog-head"><h2 id="catalog-title">Каталог</h2>
        <div className="filters" role="group" aria-label="Фильтр по объёму двигателя">
          {[0,250,300,450].map(value => <button key={value} aria-pressed={engine === value} onClick={() => setEngine(value)}>{value ? value + " см³" : "Все"}</button>)}
        </div>
      </div>
      <span className="sr-only" role="status">Моделей в каталоге: {shown.length}</span>
      <div className="product-grid">{shown.map((p,i) => <article key={p.id} className="product">
        <div className="product-photo"><img src={photo(p)} width="437" height="249" alt={p.name} loading={i < 2 ? "eager" : "lazy"} /></div>
        <div className="product-caption"><div><h3>{p.name}</h3><p>{money(p.price)}</p></div>
          <button className="add-button" onClick={() => add(p)} aria-label={"Добавить в корзину " + p.name} title="В корзину"><ShoppingCart aria-hidden="true"/><Plus aria-hidden="true" className="add-plus"/></button>
        </div>
      </article>)}</div>
    </section>
  </main>;
}

function Basket({ cart, ready, update, remove, checkout }: { cart: Cart; ready: boolean; update: (id: string, count: number) => void; remove: (id: string) => void; checkout: () => void }) {
  const selected = products.filter(p => cart[p.id]);
  const total = selected.reduce((sum,p) => sum + p.price * cart[p.id], 0);
  return <main>
    <div className="page-band"><div className="wrap band-inner"><h1>Корзина</h1><ShoppingCart aria-hidden="true"/></div></div>
    <div className="wrap basket-wrap">
      {!ready ? <p className="empty">Загружаем корзину…</p> : selected.length === 0 ?
        <div className="empty"><ShoppingCart aria-hidden="true"/><h2>Корзина пока пуста</h2><p>Выберите мотоцикл в каталоге.</p><a className="primary" href="/#catalog">Смотреть каталог</a></div> :
        <>
          <div className="cart-lines">{selected.map(p => <article key={p.id} className="cart-line">
            <img src={photo(p)} alt={p.name} width="437" height="249" />
            <div className="line-info"><h2>{p.name}</h2><p>{p.engine} см³</p><strong>{money(p.price)}</strong>
              <div className="line-actions"><div className="stepper" role="group" aria-label={"Количество " + p.name}>
                <button type="button" aria-label={"Уменьшить количество " + p.name} disabled={cart[p.id] <= 1} onClick={() => update(p.id, cart[p.id]-1)}><Minus /></button>
                <output aria-live="polite">{cart[p.id]}</output>
                <button type="button" aria-label={"Увеличить количество " + p.name} disabled={cart[p.id] >= cartLimit} onClick={() => update(p.id, cart[p.id]+1)}><Plus /></button>
              </div><button className="remove" onClick={() => remove(p.id)}>Удалить<span className="sr-only"> {p.name}</span></button></div>
            </div>
          </article>)}</div>
          <div className="shipping-summary"><Truck aria-hidden="true"/><div><strong>Доставка до пункта выдачи или до адреса</strong><p>Город и способ получения укажите при оформлении.</p><a href="/delivery">Условия доставки</a></div></div>
          <div className="checkout-box"><div className="total"><span>Итого</span><strong aria-live="polite">{money(total)}</strong></div>
            <p>Стоимость доставки согласует менеджер.</p><button className="checkout-btn" onClick={checkout}>Перейти к оформлению</button>
          </div>
          <a className="back-link" href="/#catalog"><ArrowLeft aria-hidden="true"/>Вернуться в каталог</a>
        </>}
    </div>
  </main>;
}

function Footer({ contact }: { contact: () => void }) {
  return <footer className="site-footer"><div className="wrap footer-inner">
    <div><a href="/" className="footer-logo">Колея</a><p>Мотоциклы эндуро</p></div>
    <nav aria-label="Навигация в подвале"><a href="/#catalog">Каталог</a><a href="/delivery">Доставка</a><a href="/cart">Корзина</a></nav>
    <div><button className="footer-contact" onClick={contact}>Связаться с нами</button><p>По вопросам заказа и доставки</p></div>
  </div><div className="footer-bottom">© Колея</div></footer>;
}

export default function Storefront({ page }: { page: Page }) {
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [request, setRequest] = useState<"order" | "delivery" | null>(null);
  const currentCart = useRef<Cart>({});
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => {
    function restore() { const saved = loadCart(); currentCart.current = saved; setCart(saved); }
    restore(); setReady(true);
    const sync = (event: StorageEvent) => { if (!event.key || event.key === storageKey) restore(); };
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("pageshow", restore); };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  function save(next: Cart) {
    currentCart.current = next;
    setCart(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Current-page changes stay usable when storage is unavailable. */ }
  }
  function update(id: string, count: number) {
    const next = { ...currentCart.current };
    if (count > 0) next[id] = Math.min(count, cartLimit); else delete next[id];
    save(next);
  }
  function add(p: Product) {
    const old = currentCart.current[p.id] || 0;
    if (old >= cartLimit) { setNotice({ message: "Достигнут предел количества", product: p.name, key: Date.now() }); return; }
    update(p.id, old+1);
    setNotice({ message: "Товар добавлен в корзину", product: p.name, key: Date.now() });
  }
  function openRequest(kind: "order" | "delivery") {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setNotice(null); setRequest(kind);
  }
  function closeRequest() {
    setRequest(null);
    requestAnimationFrame(() => { if (trigger.current?.isConnected) trigger.current.focus(); else document.querySelector<HTMLElement>(".empty .primary")?.focus(); });
  }
  return <>
    <Header page={page} count={Object.values(cart).reduce((sum,n)=>sum+n,0)}/>
    {page === "home" && <Catalog add={add}/>}
    {page === "delivery" && <Delivery onRequest={() => openRequest("delivery")}/>}
    {page === "cart" && <Basket cart={cart} ready={ready} update={update} remove={id => update(id,0)} checkout={() => openRequest("order")}/>}
    <Footer contact={() => openRequest("delivery")}/>
    <div className="notices" aria-live="polite" aria-atomic="true">{notice && <div className="toast" key={notice.key}><Check aria-hidden="true" className="toast-check"/>
      <div><strong>{notice.message}</strong><p>{notice.product}</p><a href="/cart">Перейти в корзину</a></div>
      <button className="icon-button" onClick={() => setNotice(null)} aria-label="Закрыть уведомление"><X/></button>
    </div>}</div>
    {request && <RequestForm kind={request} cart={cart} onClose={closeRequest} onSaved={() => { if (request === "order") save({}); }}/>}
  </>;
}
