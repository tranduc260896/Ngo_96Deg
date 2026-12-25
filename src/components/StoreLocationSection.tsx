import { Clock, ExternalLink, Facebook, MapPin, MessageSquare, Navigation, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/store';

export function StoreLocationSection() {
  return (
    <section
      id="cua-hang"
      className="py-16 sm:py-24 bg-[#F6EEDC] border-t border-[#E6D7BE] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Thông tin cửa hàng + ảnh mặt tiền thật */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-sm flex flex-col justify-between">
            <div>
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#F6EEDC]">
                <img
                  src="/assets/store/store-counter-facade.webp"
                  alt="Mặt tiền Tiệm Bánh Ngõ by 96 Degrees tại 220/19 Nguyễn Trọng Tuyển, Phú Nhuận"
                  loading="lazy"
                  className="w-full h-full object-cover"
                  width={640}
                  height={360}
                />
              </div>

              <div className="p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
                  GHÉ TIỆM BÁNH NGÕ
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#2E1416] mt-2">
                  Góc Bánh Ngọt Ấm Cúng Tại Phú Nhuận
                </h2>

                <div className="mt-5 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#801C28]/10 text-[#801C28] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4C4F]">
                        Địa chỉ tiệm
                      </p>
                      <p className="text-sm font-semibold text-[#2E1416] mt-0.5">
                        {STORE_INFO.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#801C28]/10 text-[#801C28] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4C4F]">
                        Khung giờ phục vụ
                      </p>
                      <p className="text-sm font-semibold text-[#2E1416] mt-0.5">
                        {STORE_INFO.hours}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0068FF]/10 text-[#0068FF] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4C4F]">
                        Zalo đặt bánh &amp; tư vấn
                      </p>
                      <a
                        href={STORE_INFO.zaloUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-base font-bold text-[#0068FF] hover:underline mt-0.5 inline-block"
                      >
                        Zalo: {STORE_INFO.zaloPhone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#801C28]/10 text-[#801C28] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B4C4F]">
                        Hotline gọi nhanh
                      </p>
                      <a
                        href={STORE_INFO.hotlineHref}
                        className="text-base font-bold text-[#801C28] hover:underline mt-0.5 inline-block"
                      >
                        {STORE_INFO.hotline}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E6D7BE] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={STORE_INFO.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0068FF] hover:bg-[#0057d6] text-white min-h-[46px] px-4 text-sm font-bold transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Nhắn Zalo {STORE_INFO.zaloPhone}</span>
                  </a>

                  <a
                    href={STORE_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] min-h-[44px] px-4 text-sm font-bold transition-colors"
                  >
                    <Navigation className="w-4 h-4 text-[#E5B53A]" aria-hidden="true" />
                    <span>Chỉ đường Maps</span>
                  </a>

                  <a
                    href={STORE_INFO.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#801C28]/30 hover:border-[#801C28] text-[#801C28] min-h-[44px] px-4 text-sm font-bold transition-colors"
                  >
                    <Facebook className="w-4 h-4" aria-hidden="true" />
                    <span>Fanpage</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bản đồ tương tác Google Maps */}
          <div className="relative z-0 isolate lg:col-span-7 rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-sm flex flex-col min-h-[420px]">
            <div className="px-5 py-3.5 bg-[#801C28] text-[#FDF9EE] flex items-center justify-between gap-3">
              <span className="text-sm font-semibold truncate">
                Bản đồ · {STORE_INFO.shortAddress}
              </span>
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E5B53A] hover:underline shrink-0"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            <iframe
              title="Bản đồ chỉ đường Tiệm Bánh Ngõ by 96 Degrees - 220/19 Nguyễn Trọng Tuyển, Phú Nhuận"
              src="https://www.google.com/maps?q=220/19+Nguy%E1%BB%85n+Tr%E1%BB%8Dng+Tuy%E1%BB%83n,+Ph%C6%B0%E1%BB%9Dng+8,+Ph%C3%BA+Nhu%E1%BA%ADn,+H%E1%BB%93+Ch%C3%AD+Minh&output=embed"
              className="w-full flex-1 min-h-[360px] border-0 bg-[#F6EEDC]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
