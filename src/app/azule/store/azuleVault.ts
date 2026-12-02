// Chiffrement E2E côté client - AES-GCM + PBKDF2
const KDF_ITERATIONS = 600_000;
const IV_LENGTH = 12;

export interface VaultPayload {
  cipher: string;
  iv: string;
  salt: string;
  kdfIterations: number;
}

function b64Encode(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b64Decode(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s);
  const buf = new ArrayBuffer(bin.length);
  const out = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const km = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase) as BufferSource,
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: KDF_ITERATIONS, hash: 'SHA-256' },
    km,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptJson(data: unknown, passphrase: string): Promise<VaultPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(16)) as Uint8Array<ArrayBuffer>;
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH)) as Uint8Array<ArrayBuffer>;
  const key = await deriveKey(passphrase, salt);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    new TextEncoder().encode(JSON.stringify(data)) as BufferSource,
  );
  return {
    cipher: b64Encode(ct),
    iv: b64Encode(iv.buffer as ArrayBuffer),
    salt: b64Encode(salt.buffer as ArrayBuffer),
    kdfIterations: KDF_ITERATIONS,
  };
}

export async function decryptJson<T>(p: VaultPayload, passphrase: string): Promise<T> {
  const salt = b64Decode(p.salt);
  const iv = b64Decode(p.iv);
  const cipher = b64Decode(p.cipher);
  const key = await deriveKey(passphrase, salt);
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    cipher as BufferSource,
  );
  return JSON.parse(new TextDecoder().decode(pt)) as T;
}

const PASS_KEY = 'azule:passphrase';

export function getOrCreateLocalPassphrase(): string {
  let p = localStorage.getItem(PASS_KEY);
  if (!p) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    p = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(PASS_KEY, p);
  }
  return p;
}
