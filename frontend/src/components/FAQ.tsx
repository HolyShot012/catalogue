import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT } from '../config';
import Seo from './Seo';
import { Accordion, Crumbs } from './ui';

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
];

const FAQ: React.FC = () => (
    <main className="wrap">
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
        <div className="page-head">
            <Crumbs current="Câu hỏi thường gặp" />
            <h1>Câu hỏi thường gặp</h1>
            <p>Những điều khách hàng hay hỏi khi mua phụ tùng tại Đại Lộc Phát.</p>
        </div>
        <div className="layout-side">
            <Accordion sections={questionList.map((item) => ({ title: item.question, body: [item.answer] }))} />
            <aside className="card side-card">
                <h2>Chưa thấy câu trả lời?</h2>
                <p>Gọi, nhắn Zalo hoặc để lại lời nhắn, chúng tôi sẽ liên hệ lại.</p>
                <a className="btn btn-accent" href={CONTACT.phoneHref}>Gọi {CONTACT.phone}</a>
                <Link className="btn btn-outline" to="/lien-he">Gửi lời nhắn</Link>
            </aside>
        </div>
    </main>
);

export default FAQ;
