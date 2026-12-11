# spaday-shadcn

Wrap a React component in a custom element that Spaday can create, update, and move. Bundle this JavaScript module with the UI peer, using the peer's own React 19 and React DOM 19 installations. Python apps load the peer's existing browser assets.

```jsx
import { defineReactElement } from '@1kbgz/spaday-shadcn';
import { Toggle } from './ui/toggle';

defineReactElement('kit-toggle', {
  properties: ['pressed', 'label'],
  render: ({ pressed = false, label }, host) => (
    <Toggle
      pressed={pressed}
      onPressedChange={(value) => {
        host.pressed = value;
        host.dispatchEvent(
          new CustomEvent('pressed-change', {
            detail: { pressed: value },
            bubbles: true,
            composed: true
          })
        );
      }}
    >
      <slot>{label}</slot>
    </Toggle>
  )
});
```

A peer declares the same tag, properties, and events in its Python component schema. A binding such as `.bind("pressed", "enabled", mode="two-way", event="pressed-change")` then reads the updated property. The callback can return `null` while a required bound value is loading.

- `properties` lists the JavaScript property names forwarded to the renderer. Spaday sets these as DOM properties, including arrays and objects. Values assigned before registration are replayed on upgrade.
- `render(props, host)` returns a React node. Use it to adapt callback arguments, provide a theme or portal target, and choose where to render children.
- `stylesheet` accepts a constructed `CSSStyleSheet` shared by instances of the element.
- `slotAssignment` defaults to `"named"` for ordinary and named slots. Use `"manual"` if the adapter calls `slot.assign()` to project individual light DOM children.

Each connected host owns one React root. Moving it synchronously preserves React state and focusable node identity. Removing it unmounts the root after a microtask. Reconnecting it later mounts a new root with its current property values.

Run the browser tests with `pnpm install`, `pnpm exec playwright install chromium`, and `pnpm test`. Use `pnpm check` to check types and `pnpm lint` to check formatting. The build emits JavaScript and TypeScript declarations in `dist/`.

> [!NOTE]
> This library was generated using [copier](https://copier.readthedocs.io/en/stable/) from the [Base Python Project Template repository](https://github.com/python-project-templates/base).
