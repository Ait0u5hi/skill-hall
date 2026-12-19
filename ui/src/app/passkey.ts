// Adding a passkey from the page: WebAuthn's options and answers cross the network as base64url text (the server's
// JSON), the browser's API takes and gives bytes. Newer browsers convert themselves (parseCreationOptionsFromJSON,
// toJSON); the rest are converted here. The sign-in page (web/signin.js) does the same for signing in.

type Json = Record<string, any>;

function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const plain = String(text).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(plain + "===".slice((plain.length + 3) % 4)), (c) => c.charCodeAt(0));
}

function textOf(buffer: ArrayBuffer | null | undefined): string | null {
  if (!buffer) return null;
  let binary = "";
  new Uint8Array(buffer).forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function creationOptions(options: Json): PublicKeyCredentialCreationOptions {
  const parse = (window.PublicKeyCredential as unknown as { parseCreationOptionsFromJSON?: (o: Json) => PublicKeyCredentialCreationOptions })
    ?.parseCreationOptionsFromJSON;
  if (parse) return parse(options);
  return {
    rp: options.rp, challenge: bytesOf(options.challenge), timeout: options.timeout, attestation: options.attestation,
    user: { id: bytesOf(options.user.id), name: options.user.name, displayName: options.user.displayName },
    pubKeyCredParams: options.pubKeyCredParams, authenticatorSelection: options.authenticatorSelection,
    excludeCredentials: (options.excludeCredentials || []).map((c: Json) => ({ type: c.type, id: bytesOf(c.id), transports: c.transports })),
  };
}

export function answerOf(credential: PublicKeyCredential): Json {
  const own = (credential as unknown as { toJSON?: () => Json }).toJSON;
  if (typeof own === "function") return own.call(credential);
  const r = credential.response as AuthenticatorAttestationResponse;
  return {
    id: credential.id, rawId: textOf(credential.rawId), type: credential.type,
    response: { clientDataJSON: textOf(r.clientDataJSON), attestationObject: textOf(r.attestationObject),
      transports: typeof r.getTransports === "function" ? r.getTransports() : [] },
    clientExtensionResults: credential.getClientExtensionResults(),
  };
}

export const passkeysWork = () => typeof window.PublicKeyCredential === "function" && !!navigator.credentials;
