/**
 * Pure observable operations — zero-dependency, framework-agnostic.
 * Supports both functional and instance-based subscription patterns.
 */
import type { IObserver, IObservable, ISubscription } from './types.js';
export declare namespace Observable {
    /**
     * Create a new observable subject.
     */
    function create<T>(): IObservable<T> & {
        notify: (value: T) => void;
        complete: () => void;
    };
    /**
     * Subscribe to an observable with a handler or observer object.
     */
    function subscribe<T>(observable: IObservable<T>, observer: IObserver<T> | ((value: T) => void)): ISubscription;
    /**
     * Notify all subscribers (convenience for subjects created via create()).
     */
    function notify<T>(observable: IObservable<T> & {
        notify?: (v: T) => void;
    }, value: T): void;
    /**
     * Create an observable from a static list of values (fires immediately on subscribe).
     */
    function from<T>(...values: T[]): IObservable<T>;
}
/**
 * Factory that creates a minimal observable mixin.
 */
export declare function createObservableMixin<T>(): {
    new (): {
        subscribe(observer: IObserver<T> | ((value: T) => void)): ISubscription;
        /** Emit to every subscriber. Public, not protected: an anonymous class
         *  returned from an exported factory cannot carry a protected member
         *  without breaking declaration emit (TS4094). */
        notify(value: T): void;
    };
};
