import { useEffect, useRef, useState } from 'react';
import { createStack, type Role, type StackStatus } from '../lib/stack';

const LAYERS = ['Page', 'Access', 'Rules', 'Data'];

const ROLES: { role: Role; label: string; code: string; answer: string }[] = [
  { role: 'customer', label: 'Customer', code: '200 OK', answer: 'A customer sees their own order: 3 of 9 items.' },
  { role: 'vendor', label: 'Vendor', code: '200 OK', answer: 'A vendor sees only the items they sell: 3 of 9.' },
  { role: 'admin', label: 'Admin', code: '200 OK', answer: 'An admin sees every item in every order.' },
  { role: 'guest', label: 'Not logged in', code: '401 Unauthorized', answer: 'Stopped at Access. The data was never touched.' },
];

/** Visitors choose who is asking for the orders, and watch how far the request gets. */
export const RequestStack = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const stack = useRef<ReturnType<typeof createStack>>();
  const asked = useRef(false);
  const [status, setStatus] = useState<StackStatus>();

  useEffect(() => {
    if (!canvasRef.current || !labelsRef.current) return;
    const instance = createStack(canvasRef.current, [...labelsRef.current.children] as HTMLElement[], setStatus);
    stack.current = instance;

    // Shows how it works once, unless the visitor gets there first
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const demo = still ? undefined : window.setTimeout(() => !asked.current && instance.send('vendor'), 2000);
    return () => {
      window.clearTimeout(demo);
      instance.destroy();
    };
  }, []);

  const ask = (role: Role) => {
    asked.current = true;
    stack.current?.send(role);
  };

  const asking = ROLES.find(({ role }) => role === status?.role);

  return (
    <div className="stack">
      <div className="stack-view">
        <canvas ref={canvasRef} role="img" aria-label="Four stacked layers of a web application: page, access, rules, and data" />
        <div ref={labelsRef} aria-hidden="true">
          {LAYERS.map((layer, index) => (
            <span
              key={layer}
              className="stack-label"
              data-state={status?.step === index ? (status.role === 'guest' && index === 1 ? 'refused' : 'active') : undefined}
            >
              {layer}
            </span>
          ))}
        </div>
      </div>
      <div className="stack-controls">
        <p id="asking">Who’s asking for the orders?</p>
        <div className="choices" role="group" aria-labelledby="asking">
          {ROLES.map(({ role, label }) => (
            <button key={role} type="button" aria-pressed={status?.role === role} onClick={() => ask(role)}>
              {label}
            </button>
          ))}
        </div>
        <p className="stack-answer" aria-live="polite" data-refused={asking?.role === 'guest' || undefined}>
          {status?.done && asking ? (
            <>
              <strong>{asking.code}</strong> {asking.answer}
            </>
          ) : asking ? (
            'Sending the request…'
          ) : (
            'Pick one and follow the request down.'
          )}
        </p>
      </div>
    </div>
  );
};
