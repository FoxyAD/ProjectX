/**
 * Type definitions for ssh2-sftp-client
 * Manual declaration because @types/ssh2-sftp-client doesn't exist
 */

declare module 'ssh2-sftp-client' {
  import { Readable } from 'stream';

  interface ConnectConfig {
    host: string;
    port?: number;
    username: string;
    password?: string;
    privateKey?: Buffer | string;
  }

  interface FileStats {
    size: number;
    mode: number;
    uid: number;
    gid: number;
    accessTime: number;
    modifyTime: number;
  }

  class SFTPClient {
    connect(config: ConnectConfig): Promise<void>;
    end(): Promise<void>;
    put(input: Buffer | Readable, remoteFilePath: string): Promise<string>;
    get(remoteFilePath: string): Promise<Buffer>;
    delete(remoteFilePath: string): Promise<void>;
    exists(remotePath: string): Promise<boolean | string>;
    stat(remotePath: string): Promise<FileStats>;
    mkdir(remotePath: string, recursive?: boolean): Promise<void>;
  }

  export = SFTPClient;
}
