"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { type Cart, shippingMethods } from "../lib/catalog";

type RequestProps = {
  kind: "delivery" | "order";
  cart: Cart;
  onClose: () => void;
  onSaved: () => void;
};
export function RequestForm({ kind, cart, onClose, onSaved }: RequestProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const requestId = useRef("");
  const requestLock = useRef(false);
  const [snapshot] = useState(cart);
  const title = kind === "order" ? "Оформление заказа" : "Оформление доставки";
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestLock.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const digits = String(values.phone).replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      setError("Введите номер телефона с кодом страны или города.");
      form.querySelector<HTMLInputElement>("[name=phone]")?.focus();
      return;
    }
    requestId.current ||= crypto.randomUUID();
    requestLock.current = true;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, id: requestId.current, kind, cart: snapshot }),
      });
      const data = await res.json() as { reference?: string; error?: string };
      if (!res.ok || !data.reference) throw new Error(data.error || "Не удалось сохранить заявку. Попробуйте ещё раз.");
      setReference(data.reference);
      onSaved();
    } catch (e) {
      setError(e instanceof TypeError ? "Проверьте подключение к интернету и попробуйте ещё раз." : e instanceof Error ? e.message : "Попробуйте ещё раз.");
    } finally { requestLock.current = false; setBusy(false); }
  }
  return <dialog ref={dialog} className="request-dialog" aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
    onClick={e => { if (e.target === e.currentTarget && !busy) { const r=e.currentTarget.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) onClose(); } }}>
    <button className="icon-button modal-close" aria-label="Закрыть окно" disabled={busy} onClick={onClose}><X /></button>
    {reference ? <div className="success-state" role="status"><span className="success-check"><Check /></span>
      <h2 id="dialog-title">Заявка принята</h2><p>Номер заявки <strong>№ {reference}</strong>. Вы оставили контакты для согласования стоимости и сроков доставки.</p>
      <button className="primary" onClick={onClose}>Готово</button></div> :
      <><h2 id="dialog-title">{title}</h2><p className="intro">Оставьте контакты. Менеджер свяжется с вами, чтобы согласовать цену и сроки доставки.</p>
        <form onSubmit={submit}>
          <label>Ваше имя<input name="name" autoComplete="given-name" placeholder="Имя" required minLength={2} maxLength={80} /></label>
          <label>Телефон для связи<input name="phone" type="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" required maxLength={32} /></label>
          <label>Город получения<input name="city" autoComplete="address-level2" placeholder="Например, Выборг" required minLength={2} maxLength={100} /></label>
          <fieldset><legend>Способ получения</legend><div className="radio-group">{shippingMethods.map((method,i) => <label key={method}><input type="radio" name="method" value={method} defaultChecked={i===0} />{method}</label>)}</div></fieldset>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary wide" disabled={busy}>{busy ? "Сохраняем заявку…" : "Отправить заявку"}</button>
        </form>
      </>}
  </dialog>;
}
