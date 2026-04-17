import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import CryptoJS from "crypto-js";

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY;

// Lấy key 32 bytes (AES-256) và IV 16 bytes
const key = CryptoJS.enc.Utf8.parse(SECRET_KEY.substring(0, 32));
const iv = CryptoJS.enc.Utf8.parse(SECRET_KEY.substring(0, 16));

export const encryptData = (data: string) => {
  const encrypted = CryptoJS.AES.encrypt(data, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
};

export const decryptData = (cipher: string) => {
  const decrypted = CryptoJS.AES.decrypt(cipher, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
};


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
