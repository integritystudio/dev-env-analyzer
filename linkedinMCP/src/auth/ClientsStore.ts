import { OAuthRegisteredClientsStore } from "@modelcontextprotocol/sdk/server/auth/clients.js";
import { OAuthClientInformationFull } from "@modelcontextprotocol/sdk/shared/auth.js";
import { JsonFileStore } from "./JsonFileStore.js";

const CLIENTS_FILE_NAME = "clients.json";

export class ClientsStore implements OAuthRegisteredClientsStore {
  private _file = new JsonFileStore<OAuthClientInformationFull>(CLIENTS_FILE_NAME);
  private _clientsByClientId = this._file.load();

  public getClient = (clientId: string) => this._clientsByClientId[clientId];

  public registerClient = (client: OAuthClientInformationFull) => {
    this._clientsByClientId[client.client_id] = client;
    this._file.save(this._clientsByClientId);

    return client;
  };
}
