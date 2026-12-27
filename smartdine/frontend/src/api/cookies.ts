// src/api/cookies.ts
import Cookies from "js-cookie";

interface TokenData {
  token: string;
  email: string;
  role: string;
  username: string;
}

export const getTokenFromCookies = async (): Promise<TokenData | null> => {
  const token = Cookies.get("access_token");
  const email = Cookies.get("user_email");
  const role = Cookies.get("user_role");
  const username = Cookies.get("user_name");

  if (token && email && role && username) {
    return { token, email, role, username };
  }
  return null;
};

export const setTokenToCookies = (data: TokenData) => {
  Cookies.set("access_token", data.token, { expires: 1 }); // 1 day
  Cookies.set("user_email", data.email, { expires: 1 });
  Cookies.set("user_role", data.role, { expires: 1 });
  Cookies.set("user_name", data.username, { expires: 1 });
};

export const clearCookies = () => {
  Cookies.remove("access_token");
  Cookies.remove("user_email");
  Cookies.remove("user_role");
  Cookies.remove("user_name");
};
