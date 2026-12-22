import React from "react";
import { CONTACT } from "../config";
import Seo from "./Seo";
import { Accordion, Crumbs, ZaloLink } from "./ui";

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

const TERMS = [
  ["Xi lanh inox SUS304", "2 năm", "Chống thủng lưng"],
  ["Bộ hơi SLK", "6 tháng", "Bảo hành chính hãng"],
  ["Mặt hàng khác", "Liên hệ", "Theo từng dòng sản phẩm"],
];

const CSBH: React.FC = () => (
  <main className="wrap">
    <Seo
      title="Chính sách bảo hành phụ tùng xe tải | Đại Lộc Phát"
      description="Chính sách bảo hành rõ ràng tại Đại Lộc Phát: nhiều phụ tùng xe tải được bảo hành đến 2 năm. Xem điều kiện, thời hạn và cách gửi bảo hành."
    />
    <div className="page-head">
      <Crumbs current="Chính sách bảo hành" />
      <h1>Chính sách bảo hành</h1>
      <p>Rõ ràng, minh bạch, theo dõi bằng mã QR để khách hàng yên tâm khi sử dụng sản phẩm.</p>
    </div>
    <div className="grid terms">
      {TERMS.map(([product, term, note]) => (
        <div className="card term" key={product}><span className="eyebrow">{product}</span><b>{term}</b><span>{note}</span></div>
      ))}
    </div>
    <div className="layout-side">
      <Accordion sections={POLICY_SECTIONS} />
      <aside className="card side-card">
        <h2>Yêu cầu bảo hành</h2>
        <ol>
          <li>Chụp mã QR trên sản phẩm</li>
          <li>Gửi ảnh qua Zalo {CONTACT.phone}</li>
          <li>Chúng tôi kiểm tra và phản hồi</li>
        </ol>
        <ZaloLink className="btn btn-accent">Gửi qua Zalo</ZaloLink>
        <a className="btn btn-outline" href={CONTACT.phone3Href}>Gọi số bàn {CONTACT.phone3}</a>
      </aside>
    </div>
  </main>
);

export default CSBH;
