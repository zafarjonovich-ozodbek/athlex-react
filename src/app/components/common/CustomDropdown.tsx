import {
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export interface CustomDropdownOption {
  label: string;
  value: string;
}

interface CustomDropdownProps {
  ariaLabel: string;
  className?: string;
  options: CustomDropdownOption[];
  onChange: (value: string) => void;
  value: string;
  tone?: "neutral" | "status";
}

export default function CustomDropdown({
  ariaLabel,
  className = "",
  options,
  onChange,
  value,
  tone = "neutral",
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menu, setMenu] = useState({ above: false, maxHeight: 280 });
  const typeahead = useRef({ text: "", time: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selectedOption = options.find((option) => option.value === value);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  useEffect(() => {
    if (!open) return;

    const handleOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    const handleResize = () => setOpen(false);
    document.addEventListener("pointerdown", handleOutsidePointer);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  useEffect(() => {
    const listbox = listboxRef.current;
    const option = listbox?.children[activeIndex];
    if (!open || !listbox || !option) return;

    const item = option.getBoundingClientRect();
    const bounds = listbox.getBoundingClientRect();
    if (item.top < bounds.top) listbox.scrollTop -= bounds.top - item.top;
    else if (item.bottom > bounds.bottom) listbox.scrollTop += item.bottom - bounds.bottom;
  }, [activeIndex, open]);

  const openMenu = (index = selectedIndex) => {
    const bounds = triggerRef.current?.getBoundingClientRect();
    if (!bounds || !options.length) return;

    const below = window.innerHeight - bounds.bottom - 14;
    const above = bounds.top - 14;
    const aboveFitsBetter = below < Math.min(280, options.length * 41 + 12) && above > below;
    setMenu({ above: aboveFitsBetter, maxHeight: Math.max(0, Math.min(280, aboveFitsBetter ? above : below)) });
    typeahead.current = { text: "", time: 0 };
    setActiveIndex(index);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (key === "Tab") {
      setOpen(false);
      return;
    }
    if (key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (!options.length) return;

    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key)) {
      event.preventDefault();
      if (!open) {
        openMenu(key === "Home" ? 0 : key === "End" ? options.length - 1 : selectedIndex);
      } else if (key === "Home") setActiveIndex(0);
      else if (key === "End") setActiveIndex(options.length - 1);
      else if (key === "ArrowDown") setActiveIndex(Math.min(activeIndex + 1, options.length - 1));
      else if (key === "ArrowUp") setActiveIndex(Math.max(activeIndex - 1, 0));
      else choose(activeIndex);
    } else if (key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      if (!open) openMenu();
      const now = Date.now();
      const text = (now - typeahead.current.time < 700 ? typeahead.current.text : "") + key.toLowerCase();
      typeahead.current = { text, time: now };
      const prefix = [...text].every((letter) => letter === text[0]) ? text[0] : text;
      const current = open ? activeIndex : selectedIndex;
      const start = prefix.length === 1 ? current + 1 : current;
      for (let offset = 0; offset < options.length; offset += 1) {
        const index = (start + offset) % options.length;
        if (options[index].label.toLowerCase().startsWith(prefix)) {
          setActiveIndex(index);
          break;
        }
      }
    }
  };

  return (
    <div ref={rootRef} className={`athlex-dropdown athlex-dropdown-${tone} ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className="athlex-dropdown-trigger"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && options[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
        onClick={() => open ? setOpen(false) : openMenu()}
        onKeyDown={handleTriggerKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span>{selectedOption?.label ?? value}</span>
      </button>
      <div
        ref={listboxRef}
        id={listboxId}
        className="athlex-dropdown-listbox"
        data-above={menu.above || undefined}
        style={{ maxHeight: menu.maxHeight }}
        role="listbox"
        aria-label={ariaLabel}
        hidden={!open}
      >
        {options.map((option, index) => (
          <div
            id={`${listboxId}-${index}`}
            key={option.value}
            role="option"
            aria-selected={option.value === value}
            className={`athlex-dropdown-option${option.value === value ? " is-selected" : ""}${index === activeIndex ? " is-highlighted" : ""}${tone === "status" ? ` status-${option.value.toLowerCase()}` : ""}`}
            onPointerDown={(event) => event.preventDefault()}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse" && index !== activeIndex) setActiveIndex(index);
            }}
            onClick={() => choose(index)}
          >
            {option.label}
          </div>
        ))}
      </div>
    </div>
  );
}
