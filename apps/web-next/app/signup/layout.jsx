// client page, so its metadata lives here; auth screens stay out of search
export const metadata = {
  title: "Create Account | Mimir Nest",
  robots: { index: false, follow: true },
};

export default function SignupLayout({ children }) {
  return children;
}
