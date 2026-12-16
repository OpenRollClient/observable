/**
 * Pure observable operations — zero-dependency, framework-agnostic.
 * Supports both functional and instance-based subscription patterns.
 */
/**
 * Internal subject implementation (not exported).
 */
class Subject {
    observers = new Set();
    subscribe(observer) {
        const handler = typeof observer === 'function' ? observer : observer.next.bind(observer);
        this.observers.add(handler);
        return {
            unsubscribe: () => {
                this.observers.delete(handler);
            },
        };
    }
    notify(value) {
        for (const obs of this.observers) {
            obs(value);
        }
    }
    complete() {
        this.observers.clear();
    }
}
export var Observable;
(function (Observable) {
    /**
     * Create a new observable subject.
     */
    function create() {
        const subject = new Subject();
        return {
            subscribe: subject.subscribe.bind(subject),
            notify: subject.notify.bind(subject),
            complete: subject.complete.bind(subject),
        };
    }
    Observable.create = create;
    /**
     * Subscribe to an observable with a handler or observer object.
     */
    function subscribe(observable, observer) {
        return observable.subscribe(observer);
    }
    Observable.subscribe = subscribe;
    /**
     * Notify all subscribers (convenience for subjects created via create()).
     */
    function notify(observable, value) {
        if (observable.notify)
            observable.notify(value);
    }
    Observable.notify = notify;
    /**
     * Create an observable from a static list of values (fires immediately on subscribe).
     */
    function from(...values) {
        const subject = new Subject();
        return {
            subscribe: (observer) => {
                const sub = subject.subscribe(observer);
                for (const v of values) {
                    if (typeof observer === 'function')
                        observer(v);
                    else
                        observer.next(v);
                }
                return sub;
            },
        };
    }
    Observable.from = from;
})(Observable || (Observable = {}));
/**
 * Factory that creates a minimal observable mixin.
 */
export function createObservableMixin() {
    const subject = new Subject();
    return class ObservableMixin {
        subscribe(observer) {
            return subject.subscribe(observer);
        }
        /** Emit to every subscriber. Public, not protected: an anonymous class
         *  returned from an exported factory cannot carry a protected member
         *  without breaking declaration emit (TS4094). */
        notify(value) {
            subject.notify(value);
        }
    };
}
