import type { Metadata } from "next";
import { InfoPageView } from "@/components/info-page";
import { infoPages } from "@/content/info-pages";

const page = infoPages["dieu-khoan-su-dung"];

export const metadata: Metadata = {
  title: page.documentTitle,
  description: page.description,
};

export default function Page() {
  return <InfoPageView page={page} year={new Date().getFullYear()} />;
}
