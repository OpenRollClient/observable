/**
 * Core observable types — framework-agnostic, zero-dependency.
 * All types are value-type friendly and impose no runtime cost beyond the subscription map.
 */
export interface IObserver<T> {
    next(value: T): void;
    error?(err: unknown): void;
    complete?(): void;
}
export interface ISubscription {
    unsubscribe(): void;
}
export interface IObservable<T> {
    subscribe(observer: IObserver<T> | ((value: T) => void)): ISubscription;
}
/**
 * Internal subscription handle returned by subscribe().
 */
export interface ISubscriptionHandle {
    unsubscribe: () => void;
}
