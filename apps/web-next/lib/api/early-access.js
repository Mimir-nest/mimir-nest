/**
 * Early Access API client. Submits to our own /api/early-access route, which holds the
 * Web3Forms key server-side. There is deliberately no direct-to-Web3Forms fallback.
 */

export async function submitEarlyAccess({ name = "", email, github = "", note = "" }) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return { success: false, error: "Please enter a valid email address." };
  }

  try {
    const res = await fetch("/api/early-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        github: github.trim(),
        note: note.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      return { success: true, message: "You're on the list! Keep an eye on your inbox." };
    }
    return { success: false, error: data.message || "Submission failed. Please try again." };
  } catch {
    return { success: false, error: "Could not reach the server. Please try again." };
  }
}
