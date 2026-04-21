declare module "http" {
  export type IncomingMessage = any
  export type ServerResponse = any
  export function createServer(handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>): any
}

declare module "crypto" {
  export function randomBytes(size: number): any
  export function scryptSync(password: string, salt: string, keylen: number): any
  export function timingSafeEqual(a: any, b: any): boolean
}

declare module "fs" {
  export function existsSync(path: string): boolean
  export function mkdirSync(path: string, options?: any): void
  export function readFileSync(path: string, encoding?: string): any
  export function writeFileSync(path: string, data: any): void
}

declare module "path" {
  export function extname(path: string): string
  export function join(...paths: string[]): string
  export function normalize(path: string): string
}

declare const process: any
declare const Buffer: any
