import { FaPhoneAlt, FaEnvelope, FaWeixin } from "react-icons/fa";
import { SiZalo } from "react-icons/si";
import { CONTACT } from "../config";

const buttonClass = "text-white p-3 rounded-full shadow-lg hover:scale-110 transition";

const FloatingContacts = () => {
  return (
    <div className="fixed right-4 top-1/3 z-50 flex flex-col gap-3">
      <a href={CONTACT.phoneHref} aria-label="Gọi điện" title={CONTACT.phone} className={`bg-green-600 ${buttonClass}`}>
        <FaPhoneAlt size={18} />
      </a>

      <a href={`mailto:${CONTACT.email}`} aria-label="Gửi email" title={CONTACT.email} className={`bg-blue-600 ${buttonClass}`}>
        <FaEnvelope size={18} />
      </a>

      <a href={CONTACT.zalo} target="_blank" rel="noopener noreferrer" aria-label="Zalo" title="Zalo" className={`bg-sky-500 ${buttonClass}`}>
        <SiZalo size={18} />
      </a>

      {/* WeChat is shown only once a real link is set in config.ts */}
      {CONTACT.wechat && (
        <a href={CONTACT.wechat} target="_blank" rel="noopener noreferrer" aria-label="WeChat" title="WeChat" className={`bg-emerald-500 ${buttonClass}`}>
          <FaWeixin size={18} />
        </a>
      )}
    </div>
  );
};

export default FloatingContacts;
