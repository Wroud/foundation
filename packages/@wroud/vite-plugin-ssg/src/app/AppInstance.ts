import type { IndexComponent, IndexComponentContext } from "../ssgPlugin.js";
import type { IAppContext } from "./IAppContext.js";
import type { IResponseMetadata } from "./IResponseMetadata.js";

interface IAppInitializer<T extends IAppContext> {
  (context: IndexComponentContext): T | Promise<T>;
}

interface IAppClientState<T extends IAppContext, TState> {
  (app: T, state: TState | undefined): void | Promise<void>;
}

interface IAppResponse<T extends IAppContext> {
  (app: T): IResponseMetadata | undefined | Promise<IResponseMetadata | undefined>;
}

export interface IAppConfigOptions<T extends IAppContext, TState = unknown> {
  onAppStart?: IAppInitializer<T>;
  onClientState?: IAppClientState<NoInfer<T>, TState>;
  onRoutesPrerender?: IRoutesPrerender<NoInfer<T>>;
  onResponse?: IAppResponse<NoInfer<T>>;
  onAppStop?: IAppFinalizer<NoInfer<T>>;
}

export interface IRoutesPrerender<T extends IAppContext> {
  (app: T): string[] | Promise<string[]>;
}

export interface IAppFinalizer<T extends IAppContext> {
  (app: T): void | Promise<void>;
}

export class AppInstance<T extends IAppContext> {
  index: IndexComponent;
  private onAppStart?: IAppInitializer<T>;
  private onClientState?: IAppClientState<T, any>;
  private onRoutesPrerender?: IRoutesPrerender<T>;
  private onResponse?: IAppResponse<T>;
  private onAppStop?: IAppFinalizer<T>;

  constructor(index: IndexComponent, config?: IAppConfigOptions<T, any>) {
    this.index = index;
    this.onAppStart = config?.onAppStart;
    this.onClientState = config?.onClientState;
    this.onRoutesPrerender = config?.onRoutesPrerender;
    this.onResponse = config?.onResponse;
    this.onAppStop = config?.onAppStop;
  }

  async start(context: IndexComponentContext): Promise<T> {
    if (this.onAppStart) {
      return await this.onAppStart(context);
    }
    return {
      base: context.base ?? "/",
    } as T;
  }

  async applyClientState(startData: T, state: unknown): Promise<void> {
    await this.onClientState?.(startData, state);
  }

  async getRoutesPrerender(startData: T): Promise<string[]> {
    return (await this.onRoutesPrerender?.(startData)) ?? [];
  }

  async getResponse(startData: T): Promise<IResponseMetadata | undefined> {
    return await this.onResponse?.(startData);
  }

  async stop(startData: T) {
    await this.onAppStop?.(startData);
  }
}

export function createAppConfig<T extends IAppContext, TState = unknown>(
  index: IndexComponent,
  config?: IAppConfigOptions<T, TState>,
): AppInstance<T> {
  return new AppInstance(index, config);
}

export function toAppInstance<T extends IAppContext>(
  value: IndexComponent | AppInstance<T>,
): AppInstance<T> {
  return value instanceof AppInstance ? value : new AppInstance(value);
}
