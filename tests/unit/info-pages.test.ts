import { describe, expect, it } from "vitest";
import { footerLinks, infoPages, withYear, YEAR_TOKEN, type InfoPage } from "@/content/info-pages";

const pages = Object.values(infoPages);

function allText(page: InfoPage): string[] {
  const texts: string[] = [page.heading];
  const blockTexts = (blocks: InfoPage["intro"]) =>
    blocks.flatMap((block) => (block.kind === "list" ? block.items : [block.text]));
  texts.push(...blockTexts(page.intro));
  for (const section of page.sections) {
    texts.push(section.heading, ...blockTexts(section.blocks));
    for (const child of section.children ?? []) texts.push(child.heading, ...blockTexts(child.blocks));
  }
  if (page.closing) texts.push(...blockTexts([page.closing]));
  return texts;
}

describe("info pages", () => {
  it("exposes the four footer routes in order", () => {
    expect(footerLinks).toEqual([
      { label: "Giới thiệu", href: "/gioi-thieu" },
      { label: "Điều khoản sử dụng", href: "/dieu-khoan-su-dung" },
      { label: "Chính sách bảo mật", href: "/chinh-sach-bao-mat" },
      { label: "Bản quyền", href: "/ban-quyen" },
    ]);
  });

  it("uses unique titles, descriptions and anchors", () => {
    expect(new Set(pages.map((page) => page.documentTitle)).size).toBe(pages.length);
    expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
    for (const page of pages) {
      expect(page.documentTitle.endsWith("| Wedding Music Planner")).toBe(true);
      const ids = page.sections.flatMap((section) => [section.id, ...(section.children ?? []).map((child) => child.id)]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("keeps the numbered sections of terms and privacy complete", () => {
    expect(infoPages["dieu-khoan-su-dung"].sections).toHaveLength(11);
    expect(infoPages["chinh-sach-bao-mat"].sections).toHaveLength(11);
    expect(infoPages["ban-quyen"].sections).toHaveLength(8);
    expect(infoPages["gioi-thieu"].sections.find((s) => s.children)?.children).toHaveLength(4);
  });

  it("renders the current year instead of a fixed one", () => {
    const line = infoPages["ban-quyen"].intro[0];
    expect(line.kind === "p" && line.text.includes(YEAR_TOKEN)).toBe(true);
    expect(withYear(`© ${YEAR_TOKEN} X`, 2031)).toBe("© 2031 X");
  });

  it("does not contain invented contact details", () => {
    for (const text of pages.flatMap(allText)) {
      expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
      expect(text).not.toMatch(/\+?\d[\d\s.-]{8,}\d/);
    }
  });
});
