import { useEffect, useState } from 'react';
import { defineReactElement } from '@1kbgz/spaday-shadcn';

type CounterProps = { value: { name: string }; root: string };
const counter = document.querySelector<HTMLElement & Partial<CounterProps>>('kit-counter')!;
counter.value = { name: 'before' };
counter.root = 'public property';
counter.addEventListener('cleanup', () => {
  counter.dataset.cleanups = String(Number(counter.dataset.cleanups ?? 0) + 1);
});

function Counter({ name, host }: { name: string; host: HTMLElement }) {
  const [count, setCount] = useState(0);
  useEffect(
    () => () => {
      host.dispatchEvent(new Event('cleanup'));
    },
    [host]
  );
  return (
    <button onClick={() => setCount(count + 1)}>
      {name}:{count}
    </button>
  );
}
const stylesheet = new CSSStyleSheet();
stylesheet.replaceSync('button { color: rgb(20, 75, 50) }');
defineReactElement<CounterProps>('kit-counter', {
  properties: ['value', 'root'],
  stylesheet,
  render: ({ value }, host) => (value ? <Counter name={value.name} host={host} /> : null)
});
defineReactElement('kit-slot', {
  properties: [],
  slotAssignment: 'manual',
  render: (_, host) => (
    <slot
      ref={(slot) => {
        if (slot && host.lastElementChild) slot.assign(host.lastElementChild);
      }}
    />
  )
});
