import React from 'react';
import cylinderPhoto from '../assets/product-xi-lanh-inox.webp';
import pistonPhoto from '../assets/product-piston.webp';
import Seo from './Seo';
import { Crumbs } from './ui';

const RESULTS = [
  ['31', 'năm kinh nghiệm'],
  ['1000+', 'mặt hàng phụ tùng'],
  ['3+', 'xuất xứ xe: Trung, Nhật, Hàn'],
  ['2 năm', 'bảo hành xi lanh inox'],
];

const VALUES = [
  ['Lấy hàng tận gốc', 'Đi lên từ xưởng sản xuất nên giá hợp lý mà chất lượng vẫn tốt.'],
  ['Làm theo yêu cầu', 'Nhận làm xi lanh gang theo số đo hoặc theo mẫu khách gửi.'],
  ['Bảo hành bằng QR', 'Xi lanh inox và bộ hơi SLK có mã QR, không cần giữ phiếu giấy.'],
  ['Giao toàn quốc', 'Nhiều mặt hàng có sẵn để giao ngay, hỗ trợ khi nhận hàng.'],
];

const AboutUs: React.FC = () => (
  <main>
    <Seo
      title="Giới thiệu Đại Lộc Phát – 31 năm sản xuất phụ tùng ô tô, xe tải"
      description="Công Ty Sản Xuất Thương Mại Đại Lộc Phát: hơn 31 năm vừa sản xuất vừa phân phối phụ tùng ô tô, xe tải Trung Quốc, Nhật Bản, Hàn Quốc. Bán sỉ và lẻ phụ tùng xe tải tại Bình Chánh, TP.HCM."
    />
    <div className="wrap"><div className="page-head"><Crumbs current="Giới thiệu" /></div></div>

    <section className="section">
      <div className="wrap about-intro">
        <div>
          <span className="eyebrow">Câu chuyện của chúng tôi</span>
          <h1>Từ một xưởng sản xuất nhỏ, hơn 31 năm đồng hành cùng xe tải Việt.</h1>
          <p>
            Công Ty Sản Xuất Thương Mại Đại Lộc Phát, hay còn được nhiều khách hàng quen gọi là Phụ Tùng Ô Tô Đại Lộc Phát,
            khởi nguồn từ một xưởng sản xuất nhỏ. Qua hơn 31 năm, chúng tôi đã trở thành đơn vị vừa sản xuất vừa thương mại
            phụ tùng ô tô uy tín, chuyên phục vụ các dòng xe tải Trung Quốc, Nhật Bản, Hàn Quốc và nhiều thương hiệu khác.
          </p>
          <div className="pills">{['Đa dạng', 'Bền bỉ', 'An tâm', 'Giá tốt'].map((p) => <span className="pill" key={p}>{p}</span>)}</div>
        </div>
        <div className="photo-pair">
          <img src={cylinderPhoto} alt="Xi lanh kết hợp inox SUS304 của Đại Lộc Phát" />
          <img src={pistonPhoto} alt="Piston xe tải Đại Lộc Phát" />
        </div>
      </div>
    </section>

    <section className="dark section about-dark">
      <div className="wrap">
        <span className="eyebrow">Thành tích</span>
        <h2>Phục vụ thợ máy, garage và cửa hàng từ Bắc vào Nam</h2>
        <p>Với hơn 1000 mặt hàng, giá tận gốc và giao hàng toàn quốc, phụ tùng Đại Lộc Phát đã khẳng định vị thế nhờ chất lượng và độ tin cậy.</p>
        <div className="big-stats">{RESULTS.map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}</div>
      </div>
    </section>

    <section className="section">
      <div className="wrap">
        <div className="section-head"><div><span className="eyebrow">Vì sao chọn chúng tôi</span><h2>Vừa sản xuất, vừa phân phối</h2></div></div>
        <div className="values">
          {VALUES.map(([title, text], i) => (
            <div className="card value" key={title}><span className="num">0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </div>
    </section>
  </main>
);

export default AboutUs;
