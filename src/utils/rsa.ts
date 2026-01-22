// Utility functions for RSA encryption on the client using JSEncrypt (RSA/PKCS1)
// The public key lives in the frontend; the corresponding private key should be kept on the backend.
import JSEncrypt from 'jsencrypt';

const PUBLIC_KEY_BASE64 = import.meta.env.VITE_RSA_PUBLIC_KEY || '';

export const getPublicKey = () => PUBLIC_KEY_BASE64;

const hexToBase64 = (hex: string): string => {
  if (!hex) {
    throw new Error('Encryption failed: empty payload');
  }
  const cleanHex = hex.replace(/[^0-9a-f]/gi, '');
  if (cleanHex.length % 2 !== 0) {
    throw new Error('Encryption failed: invalid hex output');
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
  }
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

/**
 * Encrypts text using JSEncrypt (RSAES-PKCS1-v1_5). Returns base64 ciphertext.
 * Mirrors the provided flow: getKey().encrypt returns hex; we convert to base64.
 */
export const encryptWithPublicKey = async (payload: string): Promise<string> => {
  const crypt = new JSEncrypt();
  crypt.setPublicKey(getPublicKey());

  const encryptedHex = crypt.getKey()?.encrypt(payload);
  if (!encryptedHex) {
    throw new Error('Encryption failed');
  }

  return hexToBase64(encryptedHex);
};

