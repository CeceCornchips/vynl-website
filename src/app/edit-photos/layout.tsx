import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit your photos",
  robots: { index: false, follow: false },
};

export default function EditPhotosLayout({ children }: { children: React.ReactNode }) {
  return children;
}
