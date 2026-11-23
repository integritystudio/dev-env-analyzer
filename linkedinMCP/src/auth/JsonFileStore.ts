import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", ".data");
const OWNER_ONLY_FILE_MODE = 0o600;
const OWNER_ONLY_DIR_MODE = 0o700;
const JSON_INDENT = 2;

export class JsonFileStore<T> {
  private _filePath: string;

  constructor(fileName: string) {
    this._filePath = join(DATA_DIR, fileName);
  }

  public load = (): Record<string, T> => {
    if (!existsSync(this._filePath)) {
      return {};
    }

    try {
      return JSON.parse(readFileSync(this._filePath, "utf8"));
    } catch (error) {
      console.error(`JsonFileStore: failed to read ${this._filePath}:`, error);
      return {};
    }
  };

  public save = (records: Record<string, T>) => {
    mkdirSync(DATA_DIR, { recursive: true, mode: OWNER_ONLY_DIR_MODE });
    writeFileSync(this._filePath, JSON.stringify(records, null, JSON_INDENT), {
      mode: OWNER_ONLY_FILE_MODE,
    });
  };
}
