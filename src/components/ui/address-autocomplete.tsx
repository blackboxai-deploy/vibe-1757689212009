'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAddressSearch } from '@/hooks/use-address-search';
import { suggestionToCoordinates, formatAddressDisplay, type AddressSuggestion } from '@/lib/geocoding';
import { type Coordinates } from '@/lib/calc';

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onLocationSelect?: (coordinates: Coordinates, address: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function AddressAutocomplete({
  value,
  onChange,
  onLocationSelect,
  placeholder = "Enter address...",
  className,
  disabled = false
}: AddressAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { query, setQuery, suggestions, isLoading, error, clearSuggestions } = useAddressSearch({
    debounceMs: 300,
    minQueryLength: 3
  });

  // Sync internal query with external value
  useEffect(() => {
    if (value !== query) {
      setQuery(value);
    }
  }, [value, query, setQuery]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setQuery(newValue);
    setIsOpen(true);
    setSelectedIndex(-1);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: AddressSuggestion) => {
    const formattedAddress = formatAddressDisplay(suggestion.display_name);
    onChange(formattedAddress);
    setQuery(formattedAddress);
    
    if (onLocationSelect) {
      const coordinates = suggestionToCoordinates(suggestion);
      onLocationSelect(coordinates, formattedAddress);
    }
    
    setIsOpen(false);
    setSelectedIndex(-1);
    clearSuggestions();
    inputRef.current?.blur();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) {
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionSelect(suggestions[selectedIndex]);
        }
        break;
      
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // Handle input focus
  const handleFocus = () => {
    if (suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show dropdown when suggestions are available
  useEffect(() => {
    if (suggestions.length > 0 && query.length >= 3) {
      setIsOpen(true);
    }
  }, [suggestions, query]);

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "pr-10",
            error && "border-destructive"
          )}
        />
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-r-transparent" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md"
        >
          {/* Loading state */}
          {isLoading && suggestions.length === 0 && (
            <div className="px-4 py-2 text-sm text-muted-foreground">
              Searching...
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="px-4 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* No results */}
          {!isLoading && !error && suggestions.length === 0 && query.length >= 3 && (
            <div className="px-4 py-2 text-sm text-muted-foreground">
              No addresses found
            </div>
          )}

          {/* Suggestions list */}
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.place_id}
              type="button"
              className={cn(
                "w-full px-4 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
                selectedIndex === index && "bg-accent text-accent-foreground"
              )}
              onClick={() => handleSuggestionSelect(suggestion)}
            >
              <div className="truncate">
                {formatAddressDisplay(suggestion.display_name)}
              </div>
              {suggestion.type && (
                <div className="text-xs text-muted-foreground mt-1 capitalize">
                  {suggestion.type}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface AddressAutocompleteWithButtonProps extends AddressAutocompleteProps {
  onFindLocation?: () => void;
  buttonText?: string;
}

export function AddressAutocompleteWithButton({
  buttonText = "Find Location",
  onFindLocation,
  ...props
}: AddressAutocompleteWithButtonProps) {
  return (
    <div className="flex gap-2">
      <AddressAutocomplete {...props} className="flex-1" />
      {onFindLocation && (
        <Button
          type="button"
          variant="outline"
          onClick={onFindLocation}
          disabled={props.disabled}
        >
          {buttonText}
        </Button>
      )}
    </div>
  );
}