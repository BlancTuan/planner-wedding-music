import { describe, expect, it } from "vitest";
import { buildFileName, slugify, withUniqueSuffix } from "@/server/storage/naming";

describe("slugify", () => {
  it("removes Vietnamese accents and maps đ", () => {
    expect(slugify("Cô Nhạc Đẹp")).toBe("co-nhac-dep");
  });

  it("turns spaces and special characters into single hyphens", () => {
    expect(slugify("  Mưa   Hạ!!! (live) _ v2 ")).toBe("mua-ha-live-v2");
  });

  it("returns an empty string when nothing usable is left", () => {
    expect(slugify("!!!")).toBe("");
  });

  it("limits length without leaving a trailing hyphen", () => {
    const out = slugify("a".repeat(10) + " " + "b".repeat(10), 11);
    expect(out).toBe("aaaaaaaaaa");
  });
});

describe("buildFileName", () => {
  it("builds the user format", () => {
    expect(buildFileName({ username: "Tuấn Phan", isAdmin: false, songName: "Cỏ Nhạc", extension: ".MP3" })).toBe(
      "tuan-phan_co-nhac.mp3",
    );
  });

  it("inserts _admin for administrators", () => {
    expect(buildFileName({ username: "admin", isAdmin: true, songName: "Nhạc không lời", extension: "mp3" })).toBe(
      "admin_admin_nhac-khong-loi.mp3",
    );
  });

  it("falls back when username or song name is empty", () => {
    expect(buildFileName({ username: "???", isAdmin: false, songName: "", extension: ".wav" })).toBe(
      "user_untitled.wav",
    );
  });
});

describe("withUniqueSuffix", () => {
  it("appends the identifier before the extension", () => {
    expect(withUniqueSuffix("a_b.mp3", "1234abcd")).toBe("a_b-1234abcd.mp3");
  });
});
