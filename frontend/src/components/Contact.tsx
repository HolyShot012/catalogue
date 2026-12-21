import React, { useRef, useState } from 'react';
import axios from 'axios';
import { FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import { gsap } from 'gsap';
import { apiUrl, CONTACT } from '../config';
import Seo from './Seo';

const Contact: React.FC = () => {
    return (
        <main className="flex items-center justify-center p-8">
            <div className="container mx-auto px-4">
                <ContactComponent1 />
                <hr />
                <ContactComponent2 />
            </div>
        </main>
    );
};

type FieldName = 'name' | 'email' | 'phone';

const input: { name: FieldName; label: string; type: string; autoComplete: string }[] = [
    { name: 'name', label: 'Họ tên', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'Địa chỉ Email', type: 'email', autoComplete: 'email' },
    { name: 'phone', label: 'Số điện thoại', type: 'tel', autoComplete: 'tel' },
];

const emptyForm = { name: '', email: '', phone: '', message: '' };

const ContactComponent1: React.FC = () => {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [form, setForm] = useState(emptyForm);
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const update = (field: keyof typeof emptyForm) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.email.trim() && !form.phone.trim()) {
            setStatus('error');
            setErrorMessage('Vui lòng nhập email hoặc số điện thoại để chúng tôi liên hệ lại.');
            return;
        }
        setStatus('sending');
        try {
            await axios.post(apiUrl('/api/contact'), form);
            setStatus('sent');
            setForm(emptyForm);
        } catch (err) {
            setStatus('error');
            const details = axios.isAxiosError(err) ? err.response?.data?.errors?.[0]?.details : undefined;
            setErrorMessage(details || 'Không thể gửi tin nhắn, vui lòng thử lại hoặc gọi điện cho chúng tôi.');
        }
    };

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
        const button = buttonRef.current;
        if (!button) return;

        const rect = button.getBoundingClientRect();
        const x = e.clientX - rect.left; // Mouse X relative to button
        const y = e.clientY - rect.top;  // Mouse Y relative to button

        // Convert to percentage for radial gradient
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        // Animate radial gradient from mouse position
        gsap.to(button, {
            duration: 0.3,
            background: `radial-gradient(circle at ${xPercent}% ${yPercent}%, #2563EB 0%, #6B7280 100%)`,
            ease: 'power2.out',
        });
    };

    const handleMouseLeave = () => {
        const button = buttonRef.current;
        if (!button) return;

        // Revert to original color
        gsap.to(button, {
            duration: 0.3,
            background: '#6B7280', // gray-500
            ease: 'power2.out',
        });
    };

    return (
        <section className="grid grid-cols-1 md:grid-cols-3 mb-8">
            <div className="p-8 bg-gradient-to-b from-gray-700 to-gray-900 text-white md:col-span-1">
                <h1 className="text-3xl font-bold mb-6">Liên hệ chúng tôi</h1>
                <Seo
                    title="Liên hệ phụ tùng xe tải Đại Lộc Phát – 149 Bùi Thanh Khiết, Bình Chánh"
                    description={`Liên hệ Đại Lộc Phát để báo giá phụ tùng xe tải: gọi ${CONTACT.phone} hoặc ${CONTACT.phone2}, Zalo, email ${CONTACT.email}. Địa chỉ: ${CONTACT.address}.`}
                />
                <p className="mb-6 text-[1.2rem]">Liên hệ với chúng tôi qua thông tin dưới đây:</p>
                <ul>
                    <ContactComponent1Item icon={MdEmail} text={CONTACT.email} href={`mailto:${CONTACT.email}`} />
                    <ContactComponent1Item icon={FaPhoneAlt} text={`SĐT: ${CONTACT.phone} (Mr. Phong) - ${CONTACT.phone2} (Mr. Vũ)`} href={CONTACT.phoneHref} />
                    <ContactComponent1Item icon={FaPhoneAlt} text={`Điện thoại bàn: ${CONTACT.phone3}`} href={CONTACT.phone3Href} />
                    <ContactComponent1Item icon={FaMapMarkerAlt} text={`Địa chỉ: ${CONTACT.address}`} href={CONTACT.mapsUrl} />
                </ul>
            </div>
            <div className="p-10 md:col-span-2">
                <h2 className="text-3xl font-bold mb-6">Liên lạc</h2>
                <form className="space-y-4" onSubmit={handleSubmit}>
                    {input.map((item) => (
                        <ContactComponent1Input
                            key={item.name}
                            id={`contact-${item.name}`}
                            label={item.label}
                            type={item.type}
                            autoComplete={item.autoComplete}
                            required={item.name === 'name'}
                            value={form[item.name]}
                            onChange={update(item.name)}
                        />
                    ))}

                    <label htmlFor="contact-message" className="block mb-1 text-sm font-bold text-[#05060f99] group-hover:text-[#05060fc2] transition-colors duration-300">
                        Lời nhắn
                    </label>
                    <textarea
                        id="contact-message"
                        required
                        maxLength={2000}
                        value={form.message}
                        onChange={update('message')}
                        rows={4}
                        className="w-full px-4 py-2 text-base bg-[#05060f0a] rounded-lg border-2 border-transparent focus:border-[#05060f] hover:border-[#05060f] transition-all duration-300 resize-none"
                    ></textarea>

                    <button
                        type="submit"
                        ref={buttonRef}
                        disabled={status === 'sending'}
                        className="bg-gray-500 text-white px-6 py-2 rounded-md cursor-pointer disabled:cursor-wait disabled:opacity-70"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        {status === 'sending' ? 'Đang gửi...' : 'Gửi'}
                    </button>
                    {status === 'sent' && (
                        <p role="status" className="text-green-700">Cảm ơn bạn! Chúng tôi đã nhận được tin nhắn và sẽ liên hệ lại sớm.</p>
                    )}
                    {status === 'error' && (
                        <p role="alert" className="text-red-600">{errorMessage}</p>
                    )}
                </form>
            </div>
        </section>
    );
};

interface ContactComponent1InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
}

const ContactComponent1Input: React.FC<ContactComponent1InputProps> = ({ id, label, ...inputProps }) => {
    return (
        <>
            <label htmlFor={id} className="block mb-1 text-sm font-bold text-[#05060f99] group-hover:text-[#05060fc2] transition-colors duration-300">
                {label}
            </label>
            <input
                id={id}
                {...inputProps}
                className="w-full h-11 px-4 text-base bg-[#05060f0a] rounded-lg border-2 border-transparent focus:border-[#05060f] hover:border-[#05060f] transition-all duration-300"
            />
        </>
    );
};

interface ContactComponent1ItemProps {
    icon: React.ComponentType<{ size?: number | string; className?: string }>;
    text: string;
    href?: string;
}

const ContactComponent1Item: React.FC<ContactComponent1ItemProps> = ({ icon: Icon, text, href }) => {
    return (
        <li className="flex items-start md:items-center gap-4 mb-8">
            <div className="flex-shrink-0 flex justify-center items-center w-fit h-fit p-3 md:p-4 border border-white rounded-full">
                <Icon size={20} />
            </div>
            {href ? (
                <a href={href} className='text-[1.1rem] break-words hover:underline' {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{text}</a>
            ) : (
                <span className='text-[1.1rem] break-words'>{text}</span>
            )}
        </li>
    );
};

const ContactComponent2: React.FC = () => {
    return (
        <section className="h-fit w-full p-5">
            <h2 className="text-3xl font-bold mb-6 text-center">Địa điểm</h2>
            <div className='h-[60vh]'>
                <iframe
                    title={`Bản đồ ${CONTACT.companyName}`}
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1215.2833664050092!2d106.57579719543595!3d10.685160925956964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317532f49dcbfd31%3A0x1dedf750f21656b5!2zMTQ5IELDuWkgVGhhbmggS2hp4bq_dCwgVFQuIFTDom4gVMO6YywgQsOsbmggQ2jDoW5oLCBI4buTIENow60gTWluaCwgVmlldG5hbQ!5e0!3m2!1sen!2s!4v1746524211608!5m2!1sen!2s"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                ></iframe>
            </div>
        </section>
    );
};

export default Contact;