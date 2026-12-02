/**
 * Address of a Lens page route on the gateway. The proxy base URL already
 * carries the server root path when the UI config reports it (resolveApiBase),
 * so the root is appended only when the base does not end with it.
 */
export function lensGatewayUrl(proxyBaseUrl: string, serverRootPath: string, path: string): string {
  const base = proxyBaseUrl.replace(/\/+$/, "");
  const root = serverRootPath.replace(/\/+$/, "");
  const prefixed = root && !base.endsWith(root) ? `${base}${root}` : base;
  return `${prefixed}${path}`;
}
