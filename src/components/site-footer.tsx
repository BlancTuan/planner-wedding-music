import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { BRAND_NAME, footerLinks } from "@/content/info-pages";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="wrap py-10 max-md:py-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-2 font-serif text-h3">
            <BrandMark className="h-5 w-7" />
            {BRAND_NAME}
          </p>
          <p className="mt-0.5 text-base text-muted">Âm nhạc hoàn hảo cho ngày trọng đại của bạn.</p>
        </div>

        <nav aria-label="Thông tin" className="mx-auto mt-8 max-w-[560px]">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2 max-md:grid-cols-1">
            {footerLinks.map((item) => (
              <li key={item.href} className="text-center">
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] flex-col items-center justify-center rounded-sm px-3 text-[17px] font-medium text-ink no-underline decoration-wine decoration-1 underline-offset-[6px] transition-colors hover:text-wine hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 flex flex-col items-center gap-0.5 border-t border-line pt-6 text-center text-sm text-muted">
          <p>© {year} {BRAND_NAME}. All rights reserved.</p>
          <p>Made with <span aria-label="tình yêu" role="img">❤️</span> for your special day.</p>
        </div>
      </div>
    </footer>
  );
}
