# @openrollclient/observable

Standalone, zero-dependency observable pattern for any TypeScript/JavaScript
codebase. Same design philosophy as `@openrollclient/flags`: value types where
possible, functional + instance APIs, à la carte layers.

## Installation

```bash
bun add @openrollclient/observable
```

## Layers

| Layer                                                 | What                                       | Best for                             |
| ----------------------------------------------------- | ------------------------------------------ | ------------------------------------ |
| **`Observable` namespace**                            | Pure functions (create, subscribe, notify) | Lightweight pub/sub, no class needed |
| **`ObservableCollection<T>`**                         | Array-like collection with events          | Lists that need onChange hooks       |
| **`createObservableMixin<T>()`**                      | Mixin factory                              | Custom classes that want subscribe() |
| **Types (`IObserver`/`IObservable`/`ISubscription`)** | Interface contracts                        | Custom implementations               |

### 1. Functional API

```ts
import { Observable } from '@openrollclient/observable'

const subject = Observable.create<number>()
const subscription = Observable.subscribe(subject, (value) => console.log(value))

Observable.notify(subject, 42) // logs 42
subscription.unsubscribe()

// Static values: fires immediately, per subscriber
const fromStatic = Observable.from('a', 'b', 'c')
```

`create<T>()` returns a subject that already exposes `notify` and `complete`;
`Observable.notify` is the functional spelling for that subject and is a no-op on
observables that do not implement `notify` (e.g. `from()`).

### 2. ObservableCollection

```ts
import { ObservableCollection } from '@openrollclient/observable'

const items = new ObservableCollection(['a', 'b'])

const unsub = items.onChange((event) => {
  console.log(event.type, event.items)
})

items.push('c') // 'push', ['c']
items.remove((item) => item === 'a') // 'remove', ['a']  (predicate, not index)
items.replace(['x']) // 'replace', ['x']
items.set(0, 'y') // 'set', ['y']
items.clear() // 'clear', []
unsub()
```

`remove` takes `(item, index) => boolean` and returns the removed items; it emits
only when at least one item matched.

### 3. Mixin factory

```ts
import { createObservableMixin } from '@openrollclient/observable'

const MyObservable = createObservableMixin<string>()

class MyStore extends MyObservable {
  // inherits subscribe(observer): ISubscription and notify(value)
}
```

`notify(value)` is **public**, not protected: an anonymous class returned from an
exported factory cannot carry a protected member without breaking declaration
emit (TS4094). One `Subject` is shared by every instance of the returned class —
see caveats.

### 4. Contract-only

```ts
import { Observable } from '@openrollclient/observable'
import type { IObservable, IObserver, ISubscription } from '@openrollclient/observable'

class CustomObservable<T> implements IObservable<T> {
  private readonly events = Observable.create<T>()

  subscribe(observer: IObserver<T> | ((v: T) => void)): ISubscription {
    return this.events.subscribe(observer)
  }
}
```

## API

### `Observable` namespace

| Method                       | Description                                                 |
| ---------------------------- | ----------------------------------------------------------- |
| `create<T>()`                | Subject with `subscribe`, `notify`, `complete`              |
| `subscribe(observable, obs)` | `observer` is a function or `{ next, error?, complete? }`   |
| `notify(observable, value)`  | Emits to all subscribers of an observable that has `notify` |
| `from(...values)`            | Observable emitting static values on each subscribe         |

### `ObservableCollection<T>`

| Method                | Description                                           |
| --------------------- | ----------------------------------------------------- |
| `push(...items)`      | Appends, emits `push`                                 |
| `remove(predicate)`   | Removes matching items, emits `remove`; returns them  |
| `clear()`             | Empties, emits `clear`                                |
| `replace(items)`      | Replaces all items, emits `replace`                   |
| `set(index, value)`   | Replaces one item (ignores out-of-range), emits `set` |
| `at(index)`           | Item at index                                         |
| `onChange(handler)`   | Subscribe to mutation events; returns unsubscribe     |
| `subscribe(observer)` | Subscribe with the observer contract                  |
| `length` / `items`    | Count / readonly view of the array                    |
| `[Symbol.iterator]()` | Iterable                                              |

### Types

| Export                     | Shape                                                                     |
| -------------------------- | ------------------------------------------------------------------------- |
| `IObserver<T>`             | `{ next(value): void; error?(e): void; complete?(): void }`               |
| `IObservable<T>`           | `{ subscribe(observer \| fn): ISubscription }`                            |
| `ISubscription`            | `{ unsubscribe(): void }`                                                 |
| `CollectionChangeEvent<T>` | `{ type: 'push'\|'remove'\|'replace'\|'clear'\|'set'; items; previous? }` |

## Performance

Each `Observable.create` allocates one subject with a `Set` of handlers;
`ObservableCollection` allocates a subject plus the backing array and one event
object per mutation. `notify` is O(subscribers) with direct calls. Handlers are
held by strong references and there is no scheduler: `notify` is synchronous, and
a throwing handler skips the rest of that cycle.

## Caveats

- **The mixin shares one subject across all instances.** Every instance of the
  class returned by `createObservableMixin<T>()` subscribes to the same set. Use
  `Observable.create()` in the constructor when instances need isolation.
- **Leaks are explicit**: always call `unsubscribe()` or use `onChange`'s return.
- **Event objects allocate** on every mutation; batch in very hot loops.

## License

MIT

## Release archive

[Download the built package archive](https://github.com/OpenRollClient/observable/releases/tag/v0.1.0). Install the downloaded file with `bun add ./openrollclient-observable-0.1.0.tgz`.
