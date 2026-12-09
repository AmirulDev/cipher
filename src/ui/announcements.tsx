import * as React from "react";

import { useControllableState } from "../lib/use-controllable-state";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";
import { Eyebrow } from "./text";

import styles from "./announcements.module.css";

export interface Announcement {
  id: string;
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  media?: React.ReactNode;
  action?: { label: string; href?: string; external?: boolean; onClick?: () => void };
}

export type AnnouncementsProps = {
  items: readonly Announcement[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  onSeen?: (id: string) => void;
  onDone?: () => void;
  loop?: boolean;
  label?: string;
};

const isImage = (media: React.ReactNode) => React.isValidElement(media) && media.type === "img";

export const Announcements = ({
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  onSeen,
  onDone,
  loop = true,
  label = "What's new"
}: AnnouncementsProps) => {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });
  const [current, setCurrent] = useControllableState({
    value: index,
    defaultValue: defaultIndex,
    onChange: onIndexChange
  });
  const next = React.useRef<HTMLButtonElement | null>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  React.useLayoutEffect(() => {
    if (isOpen && !opener.current) opener.current = document.activeElement as HTMLElement | null;
  }, [isOpen]);
  const item = items[current];
  const last = current === items.length - 1;
  const seen = React.useEffectEvent((id: string) => onSeen?.(id));
  const itemId = item?.id;
  React.useEffect(() => {
    if (isOpen && itemId) seen(itemId);
  }, [isOpen, itemId]);
  const go = (target: number) => {
    const wrapped = loop ? (target + items.length) % items.length : target;
    if (wrapped < 0 || wrapped >= items.length || wrapped === current) return;
    setCurrent(wrapped);
  };
  if (!item) return null;
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent
        data-slot="announcements"
        showCloseButton={false}
        aria-roledescription="carousel"
        className={styles.dialog}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          next.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (!opener.current?.isConnected) return;
          event.preventDefault();
          opener.current.focus();
          opener.current = null;
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(current + 1);
          if (event.key === "ArrowLeft") go(current - 1);
        }}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <div className={styles.viewport}>
          {items.map((entry, position) => {
            const active = position === current;
            const distance = Math.abs(position - current);
            const near = distance <= 1 || (loop && distance === items.length - 1);
            const image = isImage(entry.media);
            const description = entry.description && (
              <div className={styles.description}>{entry.description}</div>
            );
            return (
              <div
                key={entry.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${items.length}`}
                data-current={active || undefined}
                inert={!active}
                className={styles.card}
              >
                {entry.media && (
                  <div
                    className={styles.media}
                    data-image={image || undefined}
                    aria-hidden="true"
                    inert
                  >
                    {(near || !image) && entry.media}
                  </div>
                )}
                <div className={styles.copy}>
                  <Eyebrow>{entry.eyebrow}</Eyebrow>
                  <h3 className={styles.title}>{entry.title}</h3>
                  {active ? (
                    <DialogDescription asChild>{description}</DialogDescription>
                  ) : (
                    description
                  )}
                  {entry.action &&
                    (entry.action.href ? (
                      <Button variant="link" size="sm" asChild className={styles.action}>
                        <a
                          href={entry.action.href}
                          target={entry.action.external ? "_blank" : undefined}
                          rel={entry.action.external ? "noreferrer" : undefined}
                        >
                          {entry.action.label}
                        </a>
                      </Button>
                    ) : (
                      <Button
                        variant="link"
                        size="sm"
                        className={styles.action}
                        onClick={entry.action.onClick}
                      >
                        {entry.action.label}
                      </Button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {`${current + 1} of ${items.length}: ${item.title}`}
        </p>
        <div className={styles.footer}>
          <div className={styles.dots}>
            {items.map((entry, position) => (
              <button
                key={entry.id}
                type="button"
                className={styles.dot}
                data-current={position === current || undefined}
                aria-label={`Show ${position + 1} of ${items.length}`}
                aria-current={position === current ? "true" : undefined}
                onClick={() => go(position)}
              />
            ))}
          </div>
          <div className={styles.buttons}>
            <Button
              variant="ghost"
              size="sm"
              disabledReason={!loop && current === 0 ? "This is the first one" : undefined}
              onClick={() => go(current - 1)}
            >
              Back
            </Button>
            <Button
              ref={next}
              variant="primary"
              size="sm"
              className={styles.step}
              onClick={() => {
                if (last) {
                  setOpen(false);
                  onDone?.();
                } else go(current + 1);
              }}
            >
              {last ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
