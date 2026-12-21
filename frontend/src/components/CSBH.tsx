import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CONTACT } from '../config';
import Seo from "./Seo";

// Policy text comes from the company's documents ("Thông tin các sản phẩm",
// "Giới thiệu công ty"). Only what those documents state is written here.
const POLICY_SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Thời hạn bảo hành",
    body: [
      "Xi lanh kết hợp inox SUS304 (Dongfeng 375, NT855, KTA19): bảo hành chống thủng lưng 2 năm. Nếu sản phẩm bị lỗi hoặc thủng lưng trong 2 năm sử dụng, Đại Lộc Phát sẽ bảo hành cho khách.",
      "Bộ hơi SLK: bảo hành chính hãng 6 tháng.",
      "Các mặt hàng khác (xi lanh, piston, séc măng, trục cam, trục cơ, miểng, ron bộ, nắp và ruột sinh hàn, valve và git, bơm nhớt, bơm nước): vui lòng liên hệ để biết thời hạn bảo hành của từng dòng sản phẩm.",
    ],
  },
  {
    title: "Kiểm tra bảo hành bằng mã QR",
    body: [
      "Xi lanh kết hợp inox và bộ hơi SLK có in mã QR trên sản phẩm. Thời gian bảo hành được theo dõi qua mã QR này, vì vậy khách hàng không cần giữ phiếu giấy.",
      "Khi cần bảo hành, hãy liên hệ Đại Lộc Phát và gửi kèm hình ảnh mã QR trên sản phẩm để chúng tôi kiểm tra nhanh.",
    ],
  },
  {
    title: "Hỗ trợ khi nhận hàng",
    body: [
      "Nếu có vấn đề khi vừa nhận hàng, hãy báo ngay cho chúng tôi để được hỗ trợ. Đại Lộc Phát giao hàng toàn quốc và hỗ trợ khách hàng từ Bắc vào Nam.",
      `Liên hệ: ${CONTACT.phone} (Mr. Phong), ${CONTACT.phone2} (Mr. Vũ) – có Zalo, hoặc số bàn ${CONTACT.phone3}. Địa chỉ: 149 Bùi Thanh Khiết, thị trấn Tân Túc, huyện Bình Chánh, TP.HCM.`,
    ],
  },
];

const CSBH: React.FC = () => {
  // Which sections are open, by index.
  const [expanded, setExpanded] = useState<Record<number, boolean>>({ 0: true });
  const toggleSection = (index: number) =>
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));

  return (
    <main className="flex flex-col min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Chính sách bảo hành phụ tùng xe tải | Đại Lộc Phát"
        description="Chính sách bảo hành rõ ràng tại Đại Lộc Phát: nhiều phụ tùng xe tải được bảo hành đến 2 năm. Xem điều kiện, thời hạn và cách gửi bảo hành."
      />
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Chính Sách Bảo Hành
          </h1>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Tại Đại Lộc Phát, chúng tôi xây dựng chính sách bảo hành rõ ràng và minh bạch để khách hàng yên tâm khi sử dụng sản phẩm.
          </p>
        </header>

        {/* Policy Sections */}
        <section className="space-y-6">
          {POLICY_SECTIONS.map((section, index) => (
            <div key={section.title} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              <button
                onClick={() => toggleSection(index)}
                aria-expanded={!!expanded[index]}
                className="w-full bg-gray-800 text-white text-left px-6 py-4 flex justify-between items-center hover:bg-gray-900 transition-colors"
              >
                <h2 className="text-lg sm:text-xl font-semibold">{section.title}</h2>
                <span className="text-xl">{expanded[index] ? "−" : "+"}</span>
              </button>
              <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${
                  expanded[index] ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="p-6 space-y-4 text-gray-700 text-sm sm:text-base leading-relaxed">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Contact Section */}
        <section className="mt-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-4">
            Có câu hỏi?
          </h2>
          <p className="text-gray-700 text-sm sm:text-base mb-6">
          Đừng ngần ngại liên hệ với chúng tôi, đội ngũ Đại Lộc Phát luôn sẵn sàng hỗ trợ bạn mọi lúc!
          </p>
          <Link
            to="/lien-he"
            className="inline-block bg-gray-800 text-white px-6 py-3 rounded-md hover:bg-gray-900 transition-colors"
          >
            Liên hệ hỗ trợ
          </Link>
        </section>
      </div>
    </main>
  );
};

export default CSBH;