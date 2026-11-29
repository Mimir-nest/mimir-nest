// client page, so its metadata lives here; auth screens stay out of search
export const metadata = {
  title: "Sign In | Mimir Nest",
  robots: { index: false, follow: true },
};

export default function LoginLayout({ children }) {
  return children;
}
