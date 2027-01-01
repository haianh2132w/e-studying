import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

export function CustomSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options = [],
  placeholder = 'Chọn...',
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không có kết quả',
  className = '',
  style,
  minWidth,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState(null);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const labelMatch = String(opt.label ?? '').toLowerCase().includes(q);
      const descMatch = opt.description
        ? String(opt.description).toLowerCase().includes(q)
        : false;
      return labelMatch || descMatch;
    });
  }, [options, search]);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const preferredMaxHeight = searchable ? 310 : 270;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const availableHeight = openUp ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(120, Math.min(preferredMaxHeight, availableHeight));
    const width = Math.max(rect.width, minWidth || 0);
    const maxLeft = window.innerWidth - width - 12;
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    setMenuStyle({
      position: 'fixed',
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${maxHeight}px`,
      zIndex: 3000,
      ...(openUp
        ? { bottom: `${window.innerHeight - rect.top + gap}px`, transformOrigin: 'bottom center' }
        : { top: `${rect.bottom + gap}px`, transformOrigin: 'top center' }),
    });
  }, [searchable, minWidth]);

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();

    const selectedIdx = filteredOptions.findIndex(
      (opt) => String(opt.value) === String(value)
    );
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);

    if (searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }

    const handleMouseDown = (e) => {
      if (triggerRef.current?.contains(e.target)) return;
      if (menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };

    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };

    const handleResize = () => setOpen(false);

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, updatePosition, searchable, value, filteredOptions.length]);

  useEffect(() => {
    if (!open) setSearch('');
  }, [open]);

  const handleSelect = (opt) => {
    onChange?.(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && filteredOptions[activeIndex]) {
        e.preventDefault();
        handleSelect(filteredOptions[activeIndex]);
      }
    }
  };

  const menu =
    open && menuStyle
      ? createPortal(
          <div
            ref={menuRef}
            className="custom-select-menu"
            role="listbox"
            aria-label={ariaLabel}
            style={menuStyle}
          >
            {searchable && (
              <div className="custom-select-search">
                <Search size={14} className="custom-select-search-icon" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={searchPlaceholder}
                />
              </div>
            )}

            <div className="custom-select-list">
              {filteredOptions.length === 0 ? (
                <div className="custom-select-empty">{emptyText}</div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = String(opt.value) === String(value);
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`custom-select-option ${isSelected ? 'selected' : ''} ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(opt)}
                    >
                      {opt.dot && (
                        <span
                          className="custom-select-dot"
                          style={{ background: opt.dot }}
                        />
                      )}
                      <span className="custom-select-option-text">
                        <span className="custom-select-option-label">{opt.label}</span>
                        {opt.description && (
                          <span className="custom-select-option-desc">
                            {opt.description}
                          </span>
                        )}
                      </span>
                      {opt.badge !== undefined && opt.badge !== null && opt.badge !== '' && (
                        <span className="custom-select-badge">{opt.badge}</span>
                      )}
                      {isSelected && (
                        <Check size={15} className="custom-select-check" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`custom-select-trigger ${open ? 'open' : ''} ${className}`.trim()}
        style={style}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span className="custom-select-value">
          {selectedOption?.dot && (
            <span
              className="custom-select-dot"
              style={{ background: selectedOption.dot }}
            />
          )}
          <span
            className={`custom-select-label ${!selectedOption ? 'is-placeholder' : ''}`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        {selectedOption?.badge !== undefined &&
          selectedOption?.badge !== null &&
          selectedOption?.badge !== '' && (
            <span className="custom-select-badge">{selectedOption.badge}</span>
          )}
        <ChevronDown
          size={15}
          className={`custom-select-chevron ${open ? 'rotated' : ''}`}
        />
      </button>
      {menu}
    </>
  );
}
export default CustomSelect;
