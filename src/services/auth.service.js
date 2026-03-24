import api from "./api";

export async function signupLocal({ name, email, password, phone }) {
  const res = await api.post("/api/customer/auth/signup", {
    name,
    email,
    password,
    phone,
  });
  return res.data.data; // { token, user }
}

export async function loginLocal({ email, password }) {
  const res = await api.post("/api/customer/auth/login", { email, password });
  return res.data.data;
}

export async function googleAuth(tokenValue, tokenType = "credential") {
  const body =
    tokenType === "token"
      ? { access_token: tokenValue }
      : { idToken: tokenValue };
  const res = await api.post("/api/customer/auth/google", body);
  return res.data.data;
}

export async function appleAuth(idToken, user) {
  const res = await api.post("/api/customer/auth/apple", { idToken, user });
  return res.data.data;
}

export async function getMe() {
  const res = await api.get("/api/customer/auth/me");
  return res.data.data;
}

export async function verifyEmail({ email, otp }) {
  const res = await api.post("/api/customer/auth/verify-email", { email, otp });
  return res.data.data; // { token, user }
}

export async function resendOtp({ email }) {
  const res = await api.post("/api/customer/auth/resend-otp", { email });
  return res.data.data;
}
