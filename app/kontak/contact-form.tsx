"use client";

import { useSite } from "../cms/provider";
import type { FormEvent } from "react";

export default function ContactForm() {
  const site=useSite();
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "Pertanyaan jamaah").trim();
    const message = String(formData.get("message") ?? "").trim();
    const body = `Nama: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:${encodeURIComponent(site.identity.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-grid">
        <label>Nama<input name="name" type="text" placeholder="Nama Anda" required /></label>
        <label>Email<input name="email" type="email" placeholder="nama@email.com" required /></label>
      </div>
      <label>Subjek<input name="subject" type="text" placeholder="Topik yang ingin ditanyakan" required /></label>
      <label>Pesan<textarea name="message" placeholder="Tuliskan pesan atau pertanyaan Anda" rows={4} required /></label>
      <button className="button button-dark" type="submit">Siapkan pesan <span>→</span></button>
      <small>Pesan akan dibuka di aplikasi email Anda untuk ditinjau sebelum dikirim.</small>
    </form>
  );
}
