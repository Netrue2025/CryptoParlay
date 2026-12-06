import { startAuthentication } from "@simplewebauthn/browser";
import { authRequest } from "./auth-api";

export async function signInWithBiometrics(email: string) {
  if (!window.PublicKeyCredential || !navigator.credentials) throw new Error("This browser does not support fingerprint or Face ID sign-in.");
  const setup = await authRequest<{ options: Parameters<typeof startAuthentication>[0]["optionsJSON"]; challengeId: string }>("passkey/options", { email });
  const response = await startAuthentication({ optionsJSON: setup.options });
  return authRequest<{ user: { id: string } }>("passkey/verify", { email, response, challengeId: setup.challengeId });
}
