import "@testing-library/jest-dom/vitest";

// jsdom lacks APIs that Radix UI primitives (e.g. Select) rely on. Polyfill the
// minimum needed so shadcn components render under the test environment.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => {};
}
if (!HTMLElement.prototype.hasPointerCapture) {
  HTMLElement.prototype.hasPointerCapture = () => false;
}
if (!HTMLElement.prototype.setPointerCapture) {
  HTMLElement.prototype.setPointerCapture = () => {};
}
if (!HTMLElement.prototype.releasePointerCapture) {
  HTMLElement.prototype.releasePointerCapture = () => {};
}

// jsdom은 scrollTo를 구현하지 않는다. 단계 이동 시 호출된다.
window.scrollTo = () => {};
