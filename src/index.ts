import type { ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

export function defineReactElement<Props extends object = Record<string, unknown>>(
  tag: string,
  {
    properties,
    render,
    stylesheet,
    slotAssignment = 'named'
  }: {
    properties: readonly (keyof Props & string)[];
    render: (props: Readonly<Partial<Props>>, host: HTMLElement & Partial<Props>) => ReactNode;
    stylesheet?: CSSStyleSheet;
    slotAssignment?: SlotAssignmentMode;
  }
): void {
  class ReactElement extends HTMLElement {
    #root: Root | null = null;
    #props: Partial<Props> = {};

    constructor() {
      super();
      const shadow = this.attachShadow({ mode: 'open', slotAssignment });
      if (stylesheet) shadow.adoptedStyleSheets = [stylesheet];
      // An element may receive property values before customElements.define upgrades it.
      const host = this.#host;
      for (const name of properties) {
        if (Object.hasOwn(host, name)) {
          const value = host[name];
          delete host[name];
          host[name] = value;
        }
      }
    }

    connectedCallback() {
      this.#root ??= createRoot(this.shadowRoot!);
      this.#update();
    }

    disconnectedCallback() {
      // A synchronous DOM move reconnects the same element before this runs.
      queueMicrotask(() => {
        if (!this.isConnected) {
          this.#root?.unmount();
          this.#root = null;
        }
      });
    }

    get #host(): HTMLElement & Partial<Props> {
      // The property accessors below extend the host at registration time.
      return this as HTMLElement as HTMLElement & Partial<Props>;
    }

    #update() {
      if (this.#root) this.#root.render(render(this.#props, this.#host));
    }

    static {
      for (const name of properties) {
        Object.defineProperty(this.prototype, name, {
          get() {
            return this.#props[name];
          },
          set(value) {
            this.#props = { ...this.#props, [name]: value };
            this.#update();
          }
        });
      }
    }
  }
  customElements.define(tag, ReactElement);
}
