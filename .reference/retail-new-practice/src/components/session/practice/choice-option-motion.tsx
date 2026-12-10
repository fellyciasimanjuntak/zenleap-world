"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type PointerEvent,
} from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { choiceOptionMotionClassName } from "@/components/session/practice/choice-letter";

const hoverVars = { x: 0, scale: 1.03 };
const restVars = { x: 0, scale: 1 };

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * GSAP owns `transform`. A disabled button, touch interaction, lost pointer
 * capture, tab switch, or soal change can swallow the matching `pointerup`.
 * Every one of those exits clears GSAP's inline transform so a pressed scale
 * can never leak into the next render.
 */
export function useChoiceOptionMotion<T extends HTMLElement>(
  disabled = false,
  resetKey?: string | number,
) {
  const ref = useRef<T>(null);
  const hoveredRef = useRef(false);
  const armedRef = useRef(false);
  const pressedRef = useRef(false);

  const resetMotion = useCallback((immediate = false) => {
    const el = ref.current;
    hoveredRef.current = false;
    pressedRef.current = false;
    if (!el) return;

    gsap.killTweensOf(el);
    if (immediate || prefersReducedMotion()) {
      gsap.set(el, { clearProps: "transform" });
      return;
    }

    gsap.to(el, {
      ...restVars,
      overwrite: true,
      duration: 0.25,
      ease: "power3.out",
      onComplete: () => gsap.set(el, { clearProps: "transform" }),
    });
  }, []);

  useEffect(() => {
    const releaseLostPress = () => {
      if (pressedRef.current) resetMotion();
    };
    const resetOnBlur = () => resetMotion(true);
    const resetWhenHidden = () => {
      if (document.hidden) resetMotion(true);
    };

    window.addEventListener("pointerup", releaseLostPress);
    window.addEventListener("pointercancel", releaseLostPress);
    window.addEventListener("blur", resetOnBlur);
    document.addEventListener("visibilitychange", resetWhenHidden);

    return () => {
      window.removeEventListener("pointerup", releaseLostPress);
      window.removeEventListener("pointercancel", releaseLostPress);
      window.removeEventListener("blur", resetOnBlur);
      document.removeEventListener("visibilitychange", resetWhenHidden);
      resetMotion(true);
    };
  }, [resetMotion]);

  useLayoutEffect(() => {
    hoveredRef.current = false;
    armedRef.current = false;
    resetMotion(true);

    const frame = requestAnimationFrame(() => {
      if (!hoveredRef.current) armedRef.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [disabled, resetKey, resetMotion]);

  const tweenTo = useCallback(
    (vars: gsap.TweenVars) => {
      const el = ref.current;
      if (!el || disabled || prefersReducedMotion()) return;
      gsap.to(el, {
        overwrite: true,
        duration: 0.45,
        ease: "power3.out",
        ...vars,
      });
    },
    [disabled],
  );

  const onPointerEnter = useCallback((event: PointerEvent<T>) => {
    if (disabled || event.pointerType !== "mouse") return;
    hoveredRef.current = true;
    if (!armedRef.current) return;
    tweenTo({ ...hoverVars, duration: 0.5 });
  }, [disabled, tweenTo]);

  const onPointerLeave = useCallback(() => {
    armedRef.current = true;
    resetMotion();
  }, [resetMotion]);

  const onPointerDown = useCallback((event: PointerEvent<T>) => {
    if (disabled || !armedRef.current) return;
    pressedRef.current = true;
    hoveredRef.current = event.pointerType === "mouse";
    tweenTo({ scale: 0.97, duration: 0.12, ease: "power2.out" });
  }, [disabled, tweenTo]);

  const onPointerUp = useCallback((event: PointerEvent<T>) => {
    if (!armedRef.current || !pressedRef.current) return;
    pressedRef.current = false;
    const keepHover = event.pointerType === "mouse" && hoveredRef.current;
    if (!keepHover) hoveredRef.current = false;
    tweenTo({
      ...(keepHover ? hoverVars : restVars),
      duration: 0.35,
    });
  }, [tweenTo]);

  const onPointerCancel = useCallback(() => {
    armedRef.current = true;
    resetMotion(true);
  }, [resetMotion]);

  return {
    ref,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture: onPointerCancel,
  };
}

type ChoiceMotionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  resetKey?: string | number;
};

export function ChoiceMotionButton({
  disabled,
  resetKey,
  className,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: ChoiceMotionButtonProps) {
  const motion = useChoiceOptionMotion<HTMLButtonElement>(!!disabled, resetKey);

  return (
    <button
      type="button"
      ref={motion.ref}
      disabled={disabled}
      className={cn(choiceOptionMotionClassName(), className)}
      onPointerEnter={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onPointerEnter(event);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onPointerLeave();
        onPointerLeave?.(event);
      }}
      onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onPointerDown(event);
        onPointerDown?.(event);
      }}
      onPointerUp={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onPointerUp(event);
        onPointerUp?.(event);
      }}
      onPointerCancel={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onPointerCancel();
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event: PointerEvent<HTMLButtonElement>) => {
        motion.onLostPointerCapture();
        onLostPointerCapture?.(event);
      }}
      {...props}
    />
  );
}

type ChoiceMotionRowProps = HTMLAttributes<HTMLDivElement> & {
  disabled?: boolean;
  resetKey?: string | number;
};

export function ChoiceMotionRow({
  disabled,
  resetKey,
  className,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: ChoiceMotionRowProps) {
  const motion = useChoiceOptionMotion<HTMLDivElement>(!!disabled, resetKey);

  return (
    <div
      ref={motion.ref}
      className={cn(choiceOptionMotionClassName(), className)}
      onPointerEnter={(event: PointerEvent<HTMLDivElement>) => {
        motion.onPointerEnter(event);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
        motion.onPointerLeave();
        onPointerLeave?.(event);
      }}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        motion.onPointerDown(event);
        onPointerDown?.(event);
      }}
      onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
        motion.onPointerUp(event);
        onPointerUp?.(event);
      }}
      onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
        motion.onPointerCancel();
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event: PointerEvent<HTMLDivElement>) => {
        motion.onLostPointerCapture();
        onLostPointerCapture?.(event);
      }}
      {...props}
    />
  );
}
