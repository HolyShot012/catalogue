import React, { useState, useEffect, useRef } from 'react';
import banner from '../assets/parts-banner.webp';
import { CONTACT } from '../config';
import Seo from './Seo';
import { IoAdd } from 'react-icons/io5';
import { gsap } from 'gsap';
// Answers come from the company's own documents ("Thông tin Cty", "Thông tin các sản phẩm").
const questionList = [
    {
        question: "Đại Lộc Phát bán những phụ tùng nào?",
        answer: "Chúng tôi có hơn 1000 mặt hàng phụ tùng động cơ cho xe tải nặng và nhẹ của Trung Quốc, Nhật Bản, Hàn Quốc: xi lanh, piston, séc măng, trục cam, trục cơ, miểng dên, ron bộ, nắp sinh hàn, ruột sinh hàn, valve và git, bơm nhớt, bơm nước."
    },
    {
        question: "Vì sao giá phụ tùng ở Đại Lộc Phát cạnh tranh?",
        answer: "Đại Lộc Phát có 31 năm kinh nghiệm, đi lên từ một xưởng sản xuất và nay vừa sản xuất vừa thương mại. Chúng tôi lấy hàng tận gốc nên giá hợp lý mà chất lượng vẫn tốt."
    },
    {
        question: "Có nhận làm xi lanh theo kích thước riêng không?",
        answer: "Có. Chúng tôi nhận làm xi lanh gang theo số đo hoặc theo mẫu khách gửi. Hãy liên hệ để được tư vấn kích thước và dòng xe."
    },
    {
        question: "Xi lanh kết hợp inox SUS304 khác gì xi lanh thường?",
        answer: "Xi lanh Dongfeng 375, NT855 và KTA19 của chúng tôi được đúc kết hợp inox SUS304 với gang xám hợp kim. Lớp inox bảo vệ phần lưng nên chống thủng lưng tốt hơn hẳn loại thường, giúp chủ xe tiết kiệm chi phí và thời gian về lâu dài. Sản phẩm được bảo hành chống thủng lưng 2 năm qua mã QR và do Đại Lộc Phát phân phối độc quyền tại Việt Nam."
    },
    {
        question: "Bộ hơi SLK có cần chạy rô-đa sau khi lắp không?",
        answer: "Không. Bộ hơi SLK được sản xuất theo công nghệ tiên tiến nên không cần chạy rô-đa khi mới lắp vào động cơ, và được bảo hành chính hãng 6 tháng bằng mã QR code."
    },
    {
        question: "Có giao hàng ra tỉnh không?",
        answer: "Có. Đại Lộc Phát giao hàng toàn quốc và đang phục vụ khách hàng từ Bắc vào Nam. Nhiều mặt hàng như piston, séc măng, trục cam, trục cơ có sẵn để giao ngay."
    },
    {
        question: "Garage và cửa hàng có lấy sỉ được không?",
        answer: "Được. Khách hàng của chúng tôi gồm thợ máy, garage và các cửa hàng nhập sỉ. Hãy gọi hoặc nhắn Zalo để được báo giá theo số lượng."
    },
    {
        question: "Đặt hàng hoặc hỏi giá bằng cách nào?",
        answer: `Gọi hoặc nhắn Zalo: ${CONTACT.phone} (Mr. Phong), ${CONTACT.phone2} (Mr. Vũ), hoặc số bàn ${CONTACT.phone3}. Bạn cũng có thể ghé 149 Bùi Thanh Khiết, thị trấn Tân Túc, huyện Bình Chánh, TP.HCM.`
    }
]
const FAQ: React.FC = () => {
    return (
        <>
            <main>
                <Seo
                    title="Câu hỏi thường gặp về phụ tùng xe tải | Đại Lộc Phát"
                    description="Giải đáp thắc mắc khi mua phụ tùng xe tải tại Đại Lộc Phát: cách đặt hàng, giao hàng, bảo hành xi lanh, piston, séc măng và bán sỉ."
                    jsonLd={{
                        '@context': 'https://schema.org',
                        '@type': 'FAQPage',
                        mainEntity: questionList.map((item) => ({
                            '@type': 'Question',
                            name: item.question,
                            acceptedAnswer: { '@type': 'Answer', text: item.answer },
                        })),
                    }}
                />
                <section className={`h-[47vh] w-full relative  bg-cover bg-center`} style={{ backgroundImage: `url(${banner})` }}>
                    <div className="absolute inset-0 bg-black opacity-20"></div>
                    <h1 className="absolute inset-0 flex items-center justify-center text-white text-4xl font-bold">
                        Câu hỏi thường gặp
                    </h1>

                </section>

                <section className="px-5 py-10 space-y-3">


                    {questionList.map((item, index) => (
                        <FAQComponent2 key={index} question={item.question} answer={item.answer} />
                    ))}

                </section>
            </main >
        </>



    );
};

export default FAQ

interface FAQComponent1ItemProps {
    question: string;
    answer: string;
}

const FAQComponent2: React.FC<FAQComponent1ItemProps> = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);
    const answerRef = useRef<HTMLDivElement>(null); // Reference to the answer div for GSAP

    // GSAP animation effect
    useEffect(() => {
        if (answerRef.current) {
            if (isOpen) {
                // Animate in: slide down and fade in
                gsap.fromTo(
                    answerRef.current,
                    { height: 0, opacity: 0, overflow: 'hidden' },
                    {
                        height: 'auto',
                        opacity: 1,
                        duration: 0.5,
                        ease: 'power3.out',
                    }
                );
            } else {
                // Animate out: slide up and fade out
                gsap.to(answerRef.current, {
                    height: 0,
                    opacity: 0,
                    duration: 0.5,
                    ease: 'power3.in',
                    onComplete: () => {
                        if (answerRef.current) {
                            answerRef.current.style.overflow = 'hidden';
                        }
                    },
                });
            }
        }
    }, [isOpen]);

    return (
        <div className=" max-w-[1200px] mx-auto mb-4">
            <div
                className="bg-gray-200  rounded-lg flex justify-between items-center px-10 py-4 cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h2 className="text-lg font-bold">{question}</h2>
                <IoAdd
                    size={30}
                    className={`text-gray-500 transform transition-transform duration-300 ${isOpen ? 'rotate-45' : ''
                        }`}
                />
            </div>
            <div
                ref={answerRef}
                className="px-10 py-4"
                style={{ display: isOpen ? 'block' : 'none', overflow: 'hidden' }}
            >
                <p >{answer}</p>
            </div>
        </div>
    );
};