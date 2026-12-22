import React, { useState } from 'react';
import axios from 'axios';
import { apiUrl, CONTACT } from '../config';
import Seo from './Seo';
import { Crumbs, ZaloLink } from './ui';

const TOPICS = ['Báo giá phụ tùng', 'Làm xi lanh theo số đo', 'Bảo hành', 'Khác'];
const emptyForm = { name: '', email: '', phone: '', topic: TOPICS[0], message: '' };

const DETAILS = [
  { icon: '☎', label: 'Mr. Phong (có Zalo)', text: CONTACT.phone, href: CONTACT.phoneHref },
  { icon: '☎', label: 'Mr. Vũ (có Zalo)', text: CONTACT.phone2, href: CONTACT.phone2Href },
  { icon: '☎', label: 'Điện thoại bàn', text: CONTACT.phone3, href: CONTACT.phone3Href },
  { icon: '@', label: 'Email', text: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { icon: '⌖', label: 'Địa chỉ', text: CONTACT.address, href: CONTACT.mapsUrl },
];

const Contact: React.FC = () => {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const field = (name: keyof typeof emptyForm) => ({
    id: `contact-${name}`,
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [name]: e.target.value })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() && !form.phone.trim()) {
      setStatus('error');
      setErrorMessage('Vui lòng nhập email hoặc số điện thoại để chúng tôi liên hệ lại.');
      return;
    }
    setStatus('sending');
    try {
      const { topic, message, ...contact } = form;
      // The topic travels as the first line of the message, where the admin inbox shows it.
      await axios.post(apiUrl('/api/contact'), { ...contact, message: `[${topic}]\n${message}` });
      setStatus('sent');
      setForm(emptyForm);
    } catch (err) {
      setStatus('error');
      const details = axios.isAxiosError(err) ? err.response?.data?.errors?.[0]?.details : undefined;
      setErrorMessage(details || 'Không thể gửi tin nhắn, vui lòng thử lại hoặc gọi điện cho chúng tôi.');
    }
  };

  return (
    <main className="wrap">
      <Seo
        title="Liên hệ phụ tùng xe tải Đại Lộc Phát – 149 Bùi Thanh Khiết, Bình Chánh"
        description={`Liên hệ Đại Lộc Phát để báo giá phụ tùng xe tải: gọi ${CONTACT.phone} hoặc ${CONTACT.phone2}, Zalo, email ${CONTACT.email}. Địa chỉ: ${CONTACT.address}.`}
      />
      <div className="page-head">
        <Crumbs current="Liên hệ" />
        <h1>Liên hệ &amp; báo giá</h1>
        <p>Cách nhanh nhất là gọi hoặc nhắn Zalo. Bạn cũng có thể để lại lời nhắn, chúng tôi sẽ liên hệ lại.</p>
      </div>

      <section className="contact">
        <div className="dark contact-info">
          <h2>Thông tin liên hệ</h2>
          {DETAILS.map((d) => (
            <div className="contact-item" key={d.label}>
              <span className="ico" aria-hidden="true">{d.icon}</span>
              <div>
                <small>{d.label}</small>
                <a href={d.href} {...(d.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{d.text}</a>
              </div>
            </div>
          ))}
          <ZaloLink className="btn btn-accent">Nhắn Zalo ngay</ZaloLink>
        </div>

        <form className="card form" onSubmit={handleSubmit}>
          <h2>Gửi lời nhắn</h2>
          <div className="form-row">
            <div className="field"><label htmlFor="contact-name">Họ tên *</label><input {...field('name')} required maxLength={100} autoComplete="name" /></div>
            <div className="field"><label htmlFor="contact-phone">Số điện thoại</label><input {...field('phone')} type="tel" maxLength={30} autoComplete="tel" /></div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="contact-email">Email</label><input {...field('email')} type="email" maxLength={200} autoComplete="email" /></div>
            <div className="field">
              <label htmlFor="contact-topic">Bạn cần</label>
              <select {...field('topic')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="contact-message">Lời nhắn *</label>
            <textarea {...field('message')} required maxLength={1900} placeholder="Dòng xe, mã máy, phụ tùng cần tìm, số lượng…" />
          </div>
          <p className="hint">Cần ít nhất số điện thoại hoặc email để chúng tôi liên hệ lại.</p>
          <div><button className="btn btn-lg btn-dark" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Đang gửi…' : 'Gửi lời nhắn'}</button></div>
          {status === 'sent' && <p role="status" className="ok">Cảm ơn bạn! Chúng tôi đã nhận được tin nhắn và sẽ liên hệ lại sớm.</p>}
          {status === 'error' && <p role="alert" className="bad">{errorMessage}</p>}
        </form>
      </section>

      <div className="map">
        <iframe title={`Bản đồ ${CONTACT.companyName}`} src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1215.2833664050092!2d106.57579719543595!3d10.685160925956964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317532f49dcbfd31%3A0x1dedf750f21656b5!2zMTQ5IELDuWkgVGhhbmggS2hp4bq_dCwgVFQuIFTDom4gVMO6YywgQsOsbmggQ2jDoW5oLCBI4buTIENow60gTWluaCwgVmlldG5hbQ!5e0!3m2!1sen!2s!4v1746524211608!5m2!1sen!2s" allowFullScreen loading="lazy" />
      </div>
    </main>
  );
};

export default Contact;
