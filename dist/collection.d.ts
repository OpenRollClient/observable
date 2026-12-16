/**
 * ObservableCollection — array-like collection with mutation events.
 * Zero-dependency, works with any TypeScript codebase.
 */
import type { IObservable, IObserver, ISubscription } from './types.js';
export type CollectionChangeEvent<T> = {
    type: 'push' | 'remove' | 'replace' | 'clear' | 'set';
    items: T[];
    previous?: T[];
};
export declare class ObservableCollection<T> implements IObservable<CollectionChangeEvent<T>> {
    private _items;
    private _subject;
    constructor(initial?: T[]);
    get length(): number;
    get items(): readonly T[];
    [Symbol.iterator](): Iterator<T>;
    at(index: number): T | undefined;
    push(...items: T[]): number;
    remove(predicate: (item: T, index: number) => boolean): T[];
    clear(): void;
    replace(newItems: T[]): void;
    set(index: number, value: T): void;
    subscribe(observer: IObserver<CollectionChangeEvent<T>> | ((value: CollectionChangeEvent<T>) => void)): ISubscription;
    onChange(handler: (event: CollectionChangeEvent<T>) => void): () => void;
}
