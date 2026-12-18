import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { formatINR } from '../utils/formatters';

interface AnimatedCurrencyProps {
  value: number;
  showSign?: boolean;
  className?: string;
}

export function AnimatedCurrency({
  value,
  showSign = false,
  className = '',
}: AnimatedCurrencyProps) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      prevRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = prevRef.current;
    if (from === value) return;

    const controls = animate(from, value, {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const rounded =
          Math.round(value * 100) % 100 === 0
            ? Math.round(latest)
            : Math.round(latest * 100) / 100;
        setDisplayValue(rounded);
      },
      onComplete: () => {
        prevRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      prevRef.current = value;
      controls.stop();
    };
  }, [value, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{formatINR(displayValue, showSign)}</span>;
}

interface AnimatedPercentProps {
  value: number;
  className?: string;
}

export function AnimatedPercent({ value, className = '' }: AnimatedPercentProps) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      prevRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = prevRef.current;
    if (from === value) return;

    const controls = animate(from, value, {
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
      onComplete: () => {
        prevRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      prevRef.current = value;
      controls.stop();
    };
  }, [value, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{displayValue}%</span>;
}
