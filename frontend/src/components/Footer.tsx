import React from "react";
import { Link } from "react-router-dom";
import { CONTACT } from "../config";

interface FooterLink {
  title: string;
  url: string;
}

interface FooterProps {
  title: string;
  links: FooterLink[];
}

const footerList: FooterProps[] = [
  {
    title: "Công ty",
    links: [
      { title: "Trang chủ", url: "/" },
      { title: "Sản phẩm", url: "/san-pham" },
      { title: "Liên hệ", url: "/lien-he" },
    ],
  },
  {
    title: "Về chúng tôi",
    links: [
      { title: "Giới thiệu", url: "/gioi-thieu" },
      { title: "Câu hỏi thường gặp", url: "/faq" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { title: "Chính sách bảo hành", url: "/csbh" },
      { title: "Hỗ trợ khách hàng", url: "/lien-he" },
    ],
  },
  {
    title: "Kết nối",
    links: [
      { title: "Facebook", url: CONTACT.facebook },
      { title: "Zalo", url: CONTACT.zalo },
      ...(CONTACT.wechat ? [{ title: "WeChat", url: CONTACT.wechat }] : []),
    ],
  },
  {
    title: "Thông tin liên hệ",
    links: [
      { title: `Email: ${CONTACT.email}`, url: `mailto:${CONTACT.email}` },
      { title: `SĐT: ${CONTACT.phone}`, url: CONTACT.phoneHref },
      { title: `SĐT: ${CONTACT.phone2}`, url: CONTACT.phone2Href },
      { title: `Điện thoại bàn: ${CONTACT.phone3}`, url: CONTACT.phone3Href },
      { title: `Địa chỉ: ${CONTACT.address}`, url: CONTACT.mapsUrl },
    ],
  },
];

const linkClass = "text-white hover:text-blue-400 hover:underline text-base";

// Internal pages use the router; web, mail and phone links use a plain <a>.
const FooterLink: React.FC<FooterLink> = ({ title, url }) => {
  if (url.startsWith("/")) {
    return (
      <Link to={url} className={linkClass} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        {title}
      </Link>
    );
  }
  const isWeb = url.startsWith("http");
  return (
    <a href={url} className={linkClass} {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {title}
    </a>
  );
};

const FooterComponent: React.FC<FooterProps> = ({ title, links }) => (
  <div className="flex-1 min-w-[200px] mb-6">
    <h2 className="text-xl font-bold text-white mb-4">{title}</h2>
    <ul className="space-y-2">
      {links.map((link) => (
        <li key={link.url + link.title}>
          <FooterLink {...link} />
        </li>
      ))}
    </ul>
  </div>
);

const Footer: React.FC = () => {
  return (
    <footer className="p-8 bg-gray-800 text-white flex flex-wrap justify-around gap-6 z-20">
      {footerList.map((item) => (
        <FooterComponent key={item.title} title={item.title} links={item.links} />
      ))}
    </footer>
  );
};

export default Footer;
