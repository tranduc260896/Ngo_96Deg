import { MessageCircle, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/store';

function ZaloIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="w-7 h-7"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M24 6C13.5 6 5 13.4 5 22.5C5 27.6 7.7 32.2 12 35.2L9.8 41.6C9.6 42.2 10.2 42.7 10.8 42.4L18.1 38.6C20 39 22 39.2 24 39.2C34.5 39.2 43 31.8 43 22.6C43 13.4 34.5 6 24 6Z"
        fill="currentColor"
      />
      <text
        x="24"
        y="27"
        textAnchor="middle"
        fill="#0068FF"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        letterSpacing="-0.4"
      >
        Zalo
      </text>
    </svg>
  );
}

export function FloatingActions() {
  return (
    <div
      aria-label="Liên hệ nhanh Zalo, Messenger và Hotline"
      className="fixed bottom-4 right-3 sm:bottom-5 sm:right-6 z-30 flex flex-col items-center gap-2 sm:gap-2.5"
    >
      <a
        href={STORE_INFO.zaloUrl}
        target="_blank"
        rel="noreferrer"
        title={`Nhắn Zalo ${STORE_INFO.zaloPhone}`}
        aria-label={`Nhắn Zalo Tiệm Bánh Ngõ ${STORE_INFO.zaloPhone}`}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0068FF] hover:bg-[#0057d6] text-white shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 hover:scale-105"
      >
        <ZaloIcon />
      </a>

      <a
        href={STORE_INFO.messengerUrl}
        target="_blank"
        rel="noreferrer"
        title="Nhắn Facebook Messenger"
        aria-label="Nhắn Facebook Messenger Tiệm Bánh Ngõ"
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white hover:bg-[#FDF9EE] text-[#801C28] border border-[#801C28]/25 shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
      </a>

      <a
        href={STORE_INFO.hotlineHref}
        title={`Gọi Hotline ${STORE_INFO.hotline}`}
        aria-label={`Gọi Hotline ${STORE_INFO.hotline}`}
        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E5B53A] hover:bg-[#f0c54f] text-[#3B0D12] shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 hover:scale-105"
      >
        <Phone className="w-5 h-5" aria-hidden="true" />
      </a>
    </div>
  );
}
