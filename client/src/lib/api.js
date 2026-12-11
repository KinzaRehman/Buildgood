export async function api(path, opts = {}) {
  const res = await fetch("/api" + path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export const getHabits = () => api("/habits");
export const getHabit = (slug) => api("/habits/" + slug);
export const getMe = () => api("/auth/me");
export const login = (email, password) =>
  api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
export const signup = (name, email, password) =>
  api("/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
export const logout = () => api("/auth/logout", { method: "POST", body: "{}" });
export const getProgress = () => api("/habits/me/progress");
export const setActiveHabit = (slug) =>
  api("/habits/me/active-habit", { method: "POST", body: JSON.stringify({ slug }) });
export const checkin = (slug) =>
  api("/habits/me/checkin", { method: "POST", body: JSON.stringify({ slug }) });
export const markMemorized = (slug) =>
  api("/habits/me/memorized", { method: "POST", body: JSON.stringify({ slug }) });
