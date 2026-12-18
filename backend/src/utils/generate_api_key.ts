import crypto from "node:crypto";

export function generateApiKey(prefix = "mesh_live"): string {
    const randomBytes = crypto.randomBytes(32);

    const secret = randomBytes.toString("base64url");

    return `${prefix}_${secret}`;
}
