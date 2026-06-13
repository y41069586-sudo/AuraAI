import { customAlphabet, nanoid } from "nanoid";

export const id = (): string => nanoid(21);

const codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const referralCode = customAlphabet(codeAlphabet, 8);

export const now = (): string => new Date().toISOString();
