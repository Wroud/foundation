import type {
  IndexComponentContext,
  RscEntryComponent,
} from "../react/IndexComponent.js";
import type { IAppContext } from "./IAppContext.js";
import type { IRscResponseMetadata } from "./IResponseMetadata.js";

interface IRscInitializer<T extends IAppContext> {
  (context: IndexComponentContext): T | Promise<T>;
}

interface IRscResponse<T extends IAppContext> {
  (
    app: T,
  ):
    | IRscResponseMetadata
    | undefined
    | Promise<IRscResponseMetadata | undefined>;
}

interface IRscClientState<T extends IAppContext> {
  (app: T): unknown;
}

interface IRscRoutesPrerender<T extends IAppContext> {
  (app: T): string[] | Promise<string[]>;
}

interface IRscFinalizer<T extends IAppContext> {
  (app: T): void | Promise<void>;
}

export type RequestHandler = (request: Request) => Response | Promise<Response>;

export type RequestMiddleware = (next: RequestHandler) => RequestHandler;

export interface IRscConfigOptions<T extends IAppContext> {
  middleware?: RequestMiddleware[];
  onAppStart?: IRscInitializer<T>;
  onRoutesPrerender?: IRscRoutesPrerender<NoInfer<T>>;
  onResponse?: IRscResponse<NoInfer<T>>;
  onClientState?: IRscClientState<NoInfer<T>>;
  onAppStop?: IRscFinalizer<NoInfer<T>>;
}

export class RscInstance<T extends IAppContext> {
  root: RscEntryComponent<T>;
  readonly middleware: readonly RequestMiddleware[];
  private onAppStart?: IRscInitializer<T>;
  private onRoutesPrerender?: IRscRoutesPrerender<T>;
  private onResponse?: IRscResponse<T>;
  private onClientState?: IRscClientState<T>;
  private onAppStop?: IRscFinalizer<T>;

  constructor(root: RscEntryComponent<T>, config?: IRscConfigOptions<T>) {
    this.root = root;
    this.middleware = config?.middleware ?? [];
    this.onAppStart = config?.onAppStart;
    this.onRoutesPrerender = config?.onRoutesPrerender;
    this.onResponse = config?.onResponse;
    this.onClientState = config?.onClientState;
    this.onAppStop = config?.onAppStop;
  }

  async start(context: IndexComponentContext): Promise<T> {
    if (this.onAppStart) {
      return await this.onAppStart(context);
    }
    return { base: context.base ?? "/" } as T;
  }

  get hasRoutesPrerender(): boolean {
    return this.onRoutesPrerender !== undefined;
  }

  async getRoutesPrerender(app: T): Promise<string[]> {
    return (await this.onRoutesPrerender?.(app)) ?? [];
  }

  async getResponse(app: T): Promise<IRscResponseMetadata | undefined> {
    return await this.onResponse?.(app);
  }

  async getClientState(app: T): Promise<unknown> {
    return await this.onClientState?.(app);
  }

  async stop(app: T): Promise<void> {
    await this.onAppStop?.(app);
  }
}

export function createRscConfig<T extends IAppContext>(
  root: RscEntryComponent<T>,
  config?: IRscConfigOptions<T>,
): RscInstance<T> {
  return new RscInstance(root, config);
}

export function toRscInstance(
  value: RscEntryComponent | RscInstance<any>,
): RscInstance<any> {
  return value instanceof RscInstance ? value : new RscInstance(value);
}
