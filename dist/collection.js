/**
 * ObservableCollection — array-like collection with mutation events.
 * Zero-dependency, works with any TypeScript codebase.
 */
import { Observable } from './observable.js';
export class ObservableCollection {
    _items = [];
    _subject = Observable.create();
    constructor(initial = []) {
        this._items = [...initial];
    }
    get length() {
        return this._items.length;
    }
    get items() {
        return this._items;
    }
    [Symbol.iterator]() {
        return this._items[Symbol.iterator]();
    }
    at(index) {
        return this._items[index];
    }
    push(...items) {
        this._items.push(...items);
        this._subject.notify({ type: 'push', items });
        return this._items.length;
    }
    remove(predicate) {
        const removed = [];
        const kept = [];
        for (let i = 0; i < this._items.length; i++) {
            if (predicate(this._items[i], i))
                removed.push(this._items[i]);
            else
                kept.push(this._items[i]);
        }
        this._items = kept;
        if (removed.length > 0) {
            this._subject.notify({ type: 'remove', items: removed, previous: this._items });
        }
        return removed;
    }
    clear() {
        const previous = [...this._items];
        this._items = [];
        this._subject.notify({ type: 'clear', items: [], previous });
    }
    replace(newItems) {
        const previous = [...this._items];
        this._items = [...newItems];
        this._subject.notify({ type: 'replace', items: this._items, previous });
    }
    set(index, value) {
        if (index < 0 || index >= this._items.length)
            return;
        const previous = [...this._items];
        this._items[index] = value;
        this._subject.notify({ type: 'set', items: [value], previous });
    }
    subscribe(observer) {
        return this._subject.subscribe(observer);
    }
    onChange(handler) {
        const sub = this.subscribe(handler);
        return () => sub.unsubscribe();
    }
}
